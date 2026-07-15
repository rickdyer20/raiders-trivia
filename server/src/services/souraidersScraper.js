const BASE_URL = "https://souraiders.com";
const MEN_BASKETBALL_ROSTER_URL = `${BASE_URL}/sports/mens-basketball/roster`;
const MEN_BASKETBALL_SPORT_URL = `${BASE_URL}/sports/mens-basketball`;
const MEN_BASKETBALL_SPORT_NAME = "Mens Basketball";
const WOMEN_BASKETBALL_ROSTER_URL = `${BASE_URL}/sports/womens-basketball/roster`;
const WOMEN_BASKETBALL_SPORT_URL = `${BASE_URL}/sports/womens-basketball`;
const WOMEN_BASKETBALL_SPORT_NAME = "Womens Basketball";
const SOFTBALL_ROSTER_URL = `${BASE_URL}/sports/softball/roster`;
const SOFTBALL_SPORT_URL = `${BASE_URL}/sports/softball`;
const SOFTBALL_SPORT_NAME = "Softball";
const WOMEN_VOLLEYBALL_ROSTER_URL = `${BASE_URL}/sports/womens-volleyball/roster`;
const WOMEN_VOLLEYBALL_SPORT_URL = `${BASE_URL}/sports/womens-volleyball`;
const WOMEN_VOLLEYBALL_SPORT_NAME = "Womens Volleyball";
const FOOTBALL_ROSTER_URL = `${BASE_URL}/sports/football/roster`;
const FOOTBALL_SPORT_URL = `${BASE_URL}/sports/football`;
const FOOTBALL_SPORT_NAME = "Football";
const MEN_SOCCER_ROSTER_URL = `${BASE_URL}/sports/mens-soccer/roster`;
const MEN_SOCCER_SPORT_URL = `${BASE_URL}/sports/mens-soccer`;
const MEN_SOCCER_SPORT_NAME = "Mens Soccer";
const WOMEN_SOCCER_ROSTER_URL = `${BASE_URL}/sports/womens-soccer/roster`;
const WOMEN_SOCCER_SPORT_URL = `${BASE_URL}/sports/womens-soccer`;
const WOMEN_SOCCER_SPORT_NAME = "Womens Soccer";
const CATEGORY_STORY = "SOU Raiders - Story";
const CATEGORY_ROSTER = "SOU Raiders - Roster";
const CATEGORY_BIO = "SOU Raiders - Bio";
const CATEGORY_STATS = "SOU Raiders - Stats";

function basketballSeasonLabel(year) {
  const nextYear = (year + 1).toString().slice(-2);
  return `${year}-${nextYear}`;
}

function toNumericString(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const num = Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }

  if (Number.isInteger(num)) {
    return String(num);
  }

  return num.toFixed(1).replace(/\.0$/, "");
}

function getNestedValue(object, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), object);
}

const SPORT_PROGRAMS = [
  {
    slug: "mens-basketball",
    rosterUrl: MEN_BASKETBALL_ROSTER_URL,
    sportUrl: MEN_BASKETBALL_SPORT_URL,
    sportName: MEN_BASKETBALL_SPORT_NAME,
    playerLabel: "SOU men's basketball player",
    storyPattern: /\/mens-basketball-/i,
    statsPath: "mbball",
    careerPath: "basketball",
    seasonLabelFromYear: basketballSeasonLabel,
    archiveYearMin: 2023,
    archiveYearMax: 2025,
    bioAverageStats: ["points", "rebounds", "assists"],
    statMetrics: [
      { key: "totalPoints", label: "points", highStat: "Points", seasonPath: "season_stats.stats.points" },
      { key: "totalRebounds", label: "rebounds", highStat: "Rebounds", seasonPath: "season_stats.stats.rebounds" },
      { key: "assists", label: "assists", highStat: "Assists", seasonPath: "season_stats.stats.assists" },
      { key: "steals", label: "steals", highStat: "Steals", seasonPath: "season_stats.stats.steals" },
      { key: "blocks", label: "blocks", highStat: "Blocks", seasonPath: "season_stats.stats.blocked_shots" },
    ],
  },
  {
    slug: "womens-basketball",
    rosterUrl: WOMEN_BASKETBALL_ROSTER_URL,
    sportUrl: WOMEN_BASKETBALL_SPORT_URL,
    sportName: WOMEN_BASKETBALL_SPORT_NAME,
    playerLabel: "SOU women's basketball player",
    storyPattern: /\/womens-basketball-/i,
    statsPath: "wbball",
    careerPath: "basketball",
    seasonLabelFromYear: basketballSeasonLabel,
    archiveYearMin: 2023,
    archiveYearMax: 2025,
    bioAverageStats: ["points", "rebounds", "assists"],
    statMetrics: [
      { key: "totalPoints", label: "points", highStat: "Points", seasonPath: "season_stats.stats.points" },
      { key: "totalRebounds", label: "rebounds", highStat: "Rebounds", seasonPath: "season_stats.stats.rebounds" },
      { key: "assists", label: "assists", highStat: "Assists", seasonPath: "season_stats.stats.assists" },
      { key: "steals", label: "steals", highStat: "Steals", seasonPath: "season_stats.stats.steals" },
      { key: "blocks", label: "blocks", highStat: "Blocks", seasonPath: "season_stats.stats.blocked_shots" },
    ],
  },
  {
    slug: "softball",
    rosterUrl: SOFTBALL_ROSTER_URL,
    sportUrl: SOFTBALL_SPORT_URL,
    sportName: SOFTBALL_SPORT_NAME,
    playerLabel: "SOU softball player",
    storyPattern: /\/softball-/i,
    statsPath: "softball",
    careerPath: "baseball",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [
      { key: "hits", label: "hits", highStat: "Hits", seasonPath: "season_stats.hitting_stats.hits" },
      { key: "runsBattedIn", label: "RBIs", highStat: "RBIs", seasonPath: "season_stats.hitting_stats.runs_batted_in" },
      { key: "homeRuns", label: "home runs", highStat: "Home Runs", seasonPath: "season_stats.hitting_stats.home_runs" },
      { key: "wins", label: "wins", highStat: null, seasonPath: "season_stats.pitching_stats.wins" },
      { key: "strikeouts", label: "strikeouts", highStat: "Strikeouts", seasonPath: "season_stats.pitching_stats.strikeouts" },
    ],
  },
  {
    slug: "womens-volleyball",
    rosterUrl: WOMEN_VOLLEYBALL_ROSTER_URL,
    sportUrl: WOMEN_VOLLEYBALL_SPORT_URL,
    sportName: WOMEN_VOLLEYBALL_SPORT_NAME,
    playerLabel: "SOU women's volleyball player",
    storyPattern: /\/womens-volleyball-/i,
    statsPath: "wvball",
    careerPath: "volleyball",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2025,
    bioAverageStats: [],
    statMetrics: [
      { key: "kills", label: "kills", highStat: "Kills", seasonPath: "season_stats.offensive_stats.kills" },
      { key: "assists", label: "assists", highStat: "Assists", seasonPath: "season_stats.offensive_stats.assists" },
      { key: "serviceAces", label: "aces", highStat: "Aces", seasonPath: "season_stats.offensive_stats.service_aces" },
      { key: "digs", label: "digs", highStat: "Digs", seasonPath: "season_stats.defensive_stats.dig" },
      { key: "points", label: "points", highStat: "Points", seasonPath: "season_stats.defensive_stats.pts" },
    ],
  },
  {
    slug: "football",
    rosterUrl: FOOTBALL_ROSTER_URL,
    sportUrl: FOOTBALL_SPORT_URL,
    sportName: FOOTBALL_SPORT_NAME,
    playerLabel: "SOU football player",
    storyPattern: /\/football-/i,
    statsPath: "football",
    careerPath: "football",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [
      { key: "points", label: "points", highStat: null, seasonPath: "season_stats.scoring_stats.points" },
      { key: "touchdowns", label: "touchdowns", highStat: null, seasonPath: "season_stats.scoring_stats.touchdowns" },
      { key: "tackles", label: "tackles", highStat: "Tackles", seasonPath: "season_stats.defense_stats.total" },
      { key: "interceptions", label: "interceptions", highStat: "Interceptions", seasonPath: "season_stats.defense_stats.interceptions" },
      { key: "passDeflections", label: "pass breakups", highStat: null, seasonPath: "season_stats.defense_stats.pass_defl" },
      { key: "kickReturnYards", label: "kick return yards", highStat: null, seasonPath: "season_stats.kick_return_stats.yards" },
    ],
  },
  {
    slug: "mens-soccer",
    rosterUrl: MEN_SOCCER_ROSTER_URL,
    sportUrl: MEN_SOCCER_SPORT_URL,
    sportName: MEN_SOCCER_SPORT_NAME,
    playerLabel: "SOU men's soccer player",
    storyPattern: /\/mens-soccer-/i,
    statsPath: "msoc",
    careerPath: "msoc",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2025,
    bioAverageStats: [],
    statMetrics: [
      { key: "goals", label: "goals", highStat: "Goals" },
      { key: "assists", label: "assists", highStat: "Assists" },
      { key: "shots", label: "shots", highStat: "Shots" },
      { key: "shotsOnGoal", label: "shots on goal", highStat: "Shots On Goal" },
      { key: "minutes", label: "minutes", highStat: "Minutes" },
      { key: "saves", label: "saves", highStat: "Saves" },
      { key: "goalsAllowed", label: "goals allowed", highStat: "Goals Allowed" },
    ],
  },
  {
    slug: "womens-soccer",
    rosterUrl: WOMEN_SOCCER_ROSTER_URL,
    sportUrl: WOMEN_SOCCER_SPORT_URL,
    sportName: WOMEN_SOCCER_SPORT_NAME,
    playerLabel: "SOU women's soccer player",
    storyPattern: /\/womens-soccer-/i,
    statsPath: "wsoc",
    careerPath: "wsoc",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2025,
    bioAverageStats: [],
    statMetrics: [
      { key: "goals", label: "goals", highStat: "Goals" },
      { key: "assists", label: "assists", highStat: "Assists" },
      { key: "shots", label: "shots", highStat: "Shots" },
      { key: "shotsOnGoal", label: "shots on goal", highStat: "Shots On Goal" },
      { key: "minutes", label: "minutes", highStat: "Minutes" },
      { key: "saves", label: "saves", highStat: "Saves" },
      { key: "goalsAllowed", label: "goals allowed", highStat: "Goals Allowed" },
    ],
  },
  {
    slug: "wrestling",
    rosterUrl: `${BASE_URL}/sports/wrestling/roster`,
    sportUrl: `${BASE_URL}/sports/wrestling`,
    sportName: "Wrestling",
    playerLabel: "SOU wrestling athlete",
    storyPattern: /\/wrestling-/i,
    statsPath: "wrestling",
    careerPath: "wrestling",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
  {
    slug: "womens-wrestling",
    rosterUrl: `${BASE_URL}/sports/womens-wrestling/roster`,
    sportUrl: `${BASE_URL}/sports/womens-wrestling`,
    sportName: "Womens Wrestling",
    playerLabel: "SOU women's wrestling athlete",
    storyPattern: /\/womens-wrestling-/i,
    statsPath: "wrestling",
    careerPath: "wrestling",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
  {
    slug: "track-and-field",
    rosterUrl: `${BASE_URL}/sports/track-and-field/roster`,
    sportUrl: `${BASE_URL}/sports/track-and-field`,
    sportName: "Track and Field",
    playerLabel: "SOU track and field athlete",
    storyPattern: /\/track-and-field-/i,
    statsPath: "track-and-field",
    careerPath: "track-and-field",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
  {
    slug: "golf",
    rosterUrl: `${BASE_URL}/sports/golf/roster`,
    sportUrl: `${BASE_URL}/sports/golf`,
    sportName: "Golf",
    playerLabel: "SOU golf athlete",
    storyPattern: /\/golf-/i,
    statsPath: "golf",
    careerPath: "golf",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
  {
    slug: "beach-volleyball",
    rosterUrl: `${BASE_URL}/sports/beach-volleyball/roster`,
    sportUrl: `${BASE_URL}/sports/beach-volleyball`,
    sportName: "Beach Volleyball",
    playerLabel: "SOU beach volleyball athlete",
    storyPattern: /\/beach-volleyball-/i,
    statsPath: "beach-volleyball",
    careerPath: "beach-volleyball",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
  {
    slug: "cross-country",
    rosterUrl: `${BASE_URL}/sports/cross-country/roster`,
    sportUrl: `${BASE_URL}/sports/cross-country`,
    sportName: "Cross Country",
    playerLabel: "SOU cross country athlete",
    storyPattern: /\/cross-country-/i,
    statsPath: "cross-country",
    careerPath: "cross-country",
    seasonLabelFromYear: (year) => String(year),
    archiveYearMin: 2023,
    archiveYearMax: 2026,
    bioAverageStats: [],
    statMetrics: [],
  },
];

function unique(items) {
  return [...new Set(items)];
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function stripTags(value) {
  return decodeHtml(value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
}

function humanizeSlug(slug) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function titleCase(value) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "sports-trivia-app-bot/1.0",
      Accept: "text/html",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

function extractSportsSlugs(html) {
  const matches = [...html.matchAll(/href="https?:\/\/souraiders\.com\/sports\/([a-z-]+)"|href="\/sports\/([a-z-]+)"/gi)];

  const slugs = matches
    .map((match) => match[1] || match[2])
    .filter(Boolean)
    .filter((slug) => !slug.includes("2008") && !slug.includes("2024"));

  return unique(slugs);
}

function extractRosterUrls(html) {
  const links = [];
  const regex = /href="(\/sports\/[a-z-]+\/roster(?:\?[^\"]*)?)"/gi;

  for (const match of html.matchAll(regex)) {
    links.push(`${BASE_URL}${match[1].split("?")[0]}`);
  }

  return unique(links);
}

function extractNewsLinks(html) {
  const links = [];
  const regex = /href="([^"]*\/news\/\d{4}\/\d{1,2}\/\d{1,2}\/[^"]+)"/gi;

  for (const match of html.matchAll(regex)) {
    const href = match[1].startsWith("http") ? match[1] : `${BASE_URL}${match[1]}`;
    const slug = href.split("/").pop() || "";
    const title = humanizeSlug(slug.replace(/\.aspx$/i, "").replace(/[^a-z0-9-]/gi, ""));

    if (!title || title.length < 12) {
      continue;
    }

    links.push({ href, title });
  }

  const deduped = [];
  const seen = new Set();

  for (const link of links) {
    if (seen.has(link.href)) {
      continue;
    }

    seen.add(link.href);
    deduped.push(link);
  }

  return deduped;
}

function extractNewsLinksFromStoryJson(html) {
  const links = [];
  const regex = /"story":\{[\s\S]*?"title":"([^"]+)"[\s\S]*?"url":"(\/news\/\d{4}\/\d{1,2}\/\d{1,2}\/[^"]+?\.aspx)"/gi;

  for (const match of html.matchAll(regex)) {
    links.push({
      href: `${BASE_URL}${match[2]}`,
      title: decodeHtml(match[1]),
    });
  }

  return links;
}

function detectSportSlugFromStory(storyUrl, sportSlugs) {
  const lower = storyUrl.toLowerCase();
  const sortedSlugs = [...sportSlugs].sort((a, b) => b.length - a.length);

  return sortedSlugs.find((slug) => lower.includes(slug)) || null;
}

function parseStoryDate(storyUrl) {
  const match = storyUrl.match(/\/news\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//i);
  if (!match) {
    return null;
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function monthName(monthNumber) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthNumber - 1] || null;
}

function isRelevantStory(story, sportSlugs) {
  const title = (story.title || "").trim();
  if (!title || title.length < 16) {
    return false;
  }

  // Drop obvious promo/facility/sponsor pages that produce low-value trivia.
  const blockedTerms = ["pavilion", "tickets", "sponsor", "giveaway", "parking", "composite calendar"];
  if (blockedTerms.some((term) => title.toLowerCase().includes(term))) {
    return false;
  }

  return Boolean(detectSportSlugFromStory(story.href, sportSlugs));
}

function extractPlayerProfileLinks(html) {
  const links = [];
  const regex = /href="(\/sports\/[a-z-]+\/roster\/(?!coaches|staff)[a-z0-9\-']+\/\d+)"/gi;

  for (const match of html.matchAll(regex)) {
    links.push(`${BASE_URL}${match[1]}`);
  }

  return unique(links);
}

function parsePlayerDetailsFromText(text) {
  const details = {};
  const sectionMatch = text.match(/Position\s+(.+?)\s+Bio\s+Stats\s+Historical/i);
  const section = sectionMatch ? sectionMatch[1] : "";

  if (!section) {
    return details;
  }

  const labels = ["Position", "Class", "Height", "Weight", "Hometown", "High School", "Prev School"];

  for (let i = 0; i < labels.length; i += 1) {
    const current = labels[i];
    const next = labels[i + 1];
    const regex = next
      ? new RegExp(`${current}\\s+(.+?)\\s+${next}`)
      : new RegExp(`${current}\\s+(.+)$`);

    const match = section.match(regex);
    if (match) {
      details[current] = match[1].trim();
    }
  }

  return details;
}

function parsePlayerHeaderDetails(text, playerName) {
  const escapedName = escapeRegExp(playerName);
  const match = text.match(new RegExp(`(?:^|\\s)(\\d{1,2})\\s+${escapedName}\\s+Position\\s+`, "i"));

  return {
    jerseyNumber: match ? match[1] : null,
  };
}

function parseBiographyText(html) {
  const text = stripTags(html);
  const match = text.match(/Biography\s+(.+?)(?=\s+Footer\s+|$)/i);
  if (!match) {
    return null;
  }

  return match[1].trim();
}

function extractBioSection(bioText, label) {
  if (!bioText) {
    return null;
  }

  const sectionRegex = new RegExp(
    `${escapeRegExp(label)}:\\s+([\\s\\S]*?)(?=(?:Prior to SOU|Personal|High School|Statistics|Career Statistics|Season Statistics):|$)`,
    "i",
  );

  const match = bioText.match(sectionRegex);
  return match ? match[1].trim() : null;
}

function parsePlayerFromUrl(url) {
  const match = url.match(/\/sports\/([a-z-]+)\/roster\/([a-z0-9\-']+)\//i);
  if (!match) {
    return null;
  }

  const sportSlug = match[1];
  const playerSlug = match[2].replace(/'/g, "");

  return {
    sportSlug,
    sportName: humanizeSlug(sportSlug),
    playerName: titleCase(playerSlug.replace(/-/g, " ")),
  };
}

function extractStatsFacts(bioText) {
  const facts = [];
  const regex = /(\d{1,4}(?:,\d{3})*(?:\.\d+)?(?:-\d{1,3})?)\s+(strikeouts|touchdown passes|passing yards|wins|rebounds|points|assists|era|shutouts|completions|record|innings|saves|pins|falls|takedowns|top-?10 finishes|top-?20 finishes|birdies|aces|kills|blocks|digs|set assists|service aces|meters|seconds|minutes|personal best|pr|all-american honors)/gi;

  for (const match of bioText.matchAll(regex)) {
    facts.push(`${match[1]} ${match[2].toLowerCase()}`);
  }

  // Extra handling for golf and endurance phrasing that does not fit "number + noun" patterns.
  for (const match of bioText.matchAll(/(?:scoring averages?|stroke averages?)\s+of\s+(\d+(?:\.\d+)?)/gi)) {
    facts.push(`${match[1]} scoring average`);
  }

  for (const match of bioText.matchAll(/(?:stroke average|average)\s+of\s+(\d+(?:\.\d+)?)/gi)) {
    facts.push(`${match[1]} stroke average`);
  }

  for (const match of bioText.matchAll(/(\d+(?:\.\d+)?)\s*-?over/gi)) {
    facts.push(`${match[1]} over par`);
  }

  for (const match of bioText.matchAll(/low round\D{0,20}(\d+(?:\.\d+)?)/gi)) {
    facts.push(`${match[1]} low round`);
  }

  // Distance running and track times often appear as mm:ss(.xx) in bios.
  for (const match of bioText.matchAll(/\b(\d{1,2}:\d{2}(?:\.\d+)?)\b/g)) {
    facts.push(`${match[1]} race time`);
  }

  return unique(facts);
}

function extractAccoladePhrases(sectionText) {
  if (!sectionText) {
    return [];
  }

  const accoladeKeywords = [
    "all-",
    "honoree",
    "scholar athlete",
    "player of the year",
    "mvp",
    "all-state",
    "all-league",
    "all-conference",
    "champion",
    "selected",
    "earned",
    "named",
    "academic",
  ];

  const segments = sectionText
    .split(/\.{3}|(?<=\.)\s+/)
    .map((segment) => segment.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return unique(
    segments
      .filter((segment) => accoladeKeywords.some((keyword) => segment.toLowerCase().includes(keyword)))
      .map((segment) => segment.replace(/\.$/, ""))
      .filter((segment) => segment.length >= 18 && segment.length <= 180),
  );
}

function extractMajor(personalSection) {
  if (!personalSection) {
    return null;
  }

  const match = personalSection.match(/Majoring in ([^.]+)\./i);
  return match ? match[1].trim() : null;
}

function extractStatsRequestParams(html) {
  const params = [];
  const seen = new Set();
  const regex = /data-params='([^']+)'/g;

  for (const match of html.matchAll(regex)) {
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed && parsed.type === "stats" && typeof parsed.path === "string" && Number.isFinite(parsed.year)) {
        const key = `${parsed.rp_id}|${parsed.path}|${parsed.year}|${parsed.player_id || 0}`;
        if (!seen.has(key)) {
          seen.add(key);
          params.push(parsed);
        }
      }
    } catch {
      continue;
    }
  }

  const inlineRegex = /_params\s*=\s*\{\s*type:\s*'stats',\s*rp_id:\s*(\d+),\s*path:\s*'([^']+)',\s*year:\s*(\d+),\s*player_id:\s*(\d+)\s*\}/gi;
  for (const match of html.matchAll(inlineRegex)) {
    const parsed = {
      type: "stats",
      rp_id: Number(match[1]),
      path: match[2],
      year: Number(match[3]),
      player_id: Number(match[4]),
    };
    const key = `${parsed.rp_id}|${parsed.path}|${parsed.year}|${parsed.player_id}`;
    if (!seen.has(key)) {
      seen.add(key);
      params.push(parsed);
    }
  }

  return params;
}

async function fetchStatsResponse(params) {
  const search = new URLSearchParams({
    type: "stats",
    rp_id: String(params.rp_id),
    path: String(params.path),
    year: String(params.year),
    player_id: String(params.player_id || 0),
  });

  const response = await fetch(`${BASE_URL}/services/responsive-roster-bio.ashx?${search.toString()}`, {
    headers: {
      "User-Agent": "sports-trivia-app-bot/1.0",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/json,text/plain,*/*",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch stats response: ${response.status}`);
  }

  return response.json();
}

async function fetchCareerStatsResponse(rpId, profileUrl, path = "basketball") {
  const search = new URLSearchParams({
    type: "career-stats",
    rp_id: String(rpId),
    path: String(path),
  });

  const response = await fetch(`${BASE_URL}/services/responsive-roster-bio.ashx?${search.toString()}`, {
    headers: {
      "User-Agent": "sports-trivia-app-bot/1.0",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/json,text/plain,*/*",
      Referer: profileUrl || MEN_BASKETBALL_ROSTER_URL,
    },
  });

  if (!response.ok) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

function parseHtmlTableCells(html) {
  const normalizedHtml = html.replace(/<td([^>]*)\/>/gi, "<td$1></td>");
  return [...normalizedHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((match) => stripTags(match[1]));
}

function parseStatsTotals(currentStatsHtml) {
  if (!currentStatsHtml) {
    return null;
  }

  const footerMatch = currentStatsHtml.match(/<tfoot>[\s\S]*?<tr>([\s\S]*?)<\/tr>[\s\S]*?<\/tfoot>/i);
  if (!footerMatch) {
    return null;
  }

  const cells = parseHtmlTableCells(footerMatch[1]);
  if (cells.length < 21) {
    return null;
  }

  return {
    minutes: cells[3] || null,
    fieldGoals: cells[4] || null,
    fieldGoalPct: cells[5] || null,
    threes: cells[6] || null,
    threePct: cells[7] || null,
    freeThrows: cells[8] || null,
    freeThrowPct: cells[9] || null,
    offensiveRebounds: cells[10] || null,
    defensiveRebounds: cells[11] || null,
    totalRebounds: cells[12] || null,
    reboundsPerGame: cells[13] || null,
    personalFouls: cells[14] || null,
    assists: cells[15] || null,
    turnovers: cells[16] || null,
    blocks: cells[17] || null,
    steals: cells[18] || null,
    totalPoints: cells[19] || null,
    pointsPerGame: cells[20] || null,
  };
}

function parseSeasonHighs(gamehighStatsHtml) {
  if (!gamehighStatsHtml) {
    return [];
  }

  const rows = [];
  const rowRegex = /<tr>([\s\S]*?)<\/tr>/gi;

  for (const match of gamehighStatsHtml.matchAll(rowRegex)) {
    const cells = parseHtmlTableCells(match[1]);
    if (cells.length < 4 || cells[0] === "Statistic") {
      continue;
    }

    rows.push({
      stat: cells[0],
      value: cells[1],
      date: cells[2],
      opponent: cells[3],
    });
  }

  return rows;
}

function extractSeasonTotalsFromCareerPayload(payload, config) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const metricsWithSeasonPath = (config.statMetrics || []).filter((metric) => metric.seasonPath);
  if (metricsWithSeasonPath.length === 0) {
    return [];
  }

  const seasons = [];
  for (const seasonKey of Object.keys(payload)) {
    const seasonEntry = payload[seasonKey];
    const totals = {};

    for (const metric of metricsWithSeasonPath) {
      const rawValue = getNestedValue(seasonEntry, metric.seasonPath);
      const normalized = toNumericString(rawValue);
      if (normalized !== null && normalized !== "0") {
        totals[metric.key] = normalized;
      }
    }

    if (Object.keys(totals).length > 0) {
      seasons.push({
        season: String(seasonKey),
        totals,
      });
    }
  }

  return seasons;
}

function parseCareerTotalsFromCareerPayload(payload, config) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const metricsWithSeasonPath = (config.statMetrics || []).filter((metric) => metric.seasonPath);
  if (metricsWithSeasonPath.length === 0) {
    return null;
  }

  const totals = {};
  for (const metric of metricsWithSeasonPath) {
    totals[metric.key] = 0;
  }
  let foundSeason = false;

  for (const seasonKey of Object.keys(payload)) {
    const seasonEntry = payload[seasonKey];
    let seasonHadMetric = false;

    for (const metric of metricsWithSeasonPath) {
      const rawValue = getNestedValue(seasonEntry, metric.seasonPath);
      const numeric = Number(rawValue);
      if (!Number.isFinite(numeric)) {
        continue;
      }

      totals[metric.key] += numeric;
      seasonHadMetric = true;
    }

    if (seasonHadMetric) {
      foundSeason = true;
    }
  }

  if (!foundSeason) {
    return null;
  }

  const normalizedTotals = {};
  for (const metric of metricsWithSeasonPath) {
    const normalized = toNumericString(totals[metric.key]);
    if (normalized !== null && normalized !== "0") {
      normalizedTotals[metric.key] = normalized;
    }
  }

  return Object.keys(normalizedTotals).length > 0 ? normalizedTotals : null;
}

function normalizeStatLabel(label) {
  const normalized = label.toLowerCase();
  if (normalized.startsWith("point")) return "points";
  if (normalized.startsWith("rebound")) return "rebounds";
  if (normalized.startsWith("assist")) return "assists";
  if (normalized.startsWith("steal")) return "steals";
  if (normalized.startsWith("block")) return "blocks";
  return normalized;
}

function extractSeasonAverageRecords(bioText) {
  const records = [];
  const seasonRegex = /(\d{4}-\d{2}):([\s\S]*?)(?=\d{4}-\d{2}:|Prior to SOU:|Personal:|High School:|$)/g;

  for (const seasonMatch of bioText.matchAll(seasonRegex)) {
    const season = seasonMatch[1];
    const section = seasonMatch[2];

    const avgMatch = section.match(/(?:Averaged|averaging)\s+([\s\S]*?)(?:\.\.\.|\s+with\s+|\s+while\s+|\s+and\s+shot\s+|$)/i);
    if (!avgMatch) {
      continue;
    }

    const statSegment = avgMatch[1];
    const stats = [];
    const statRegex = /(\d+(?:\.\d+)?)\s+(points?[a-z]*|rebounds?[a-z]*|assists?[a-z]*|steals?[a-z]*|blocks?[a-z]*)/gi;

    for (const statMatch of statSegment.matchAll(statRegex)) {
      stats.push({
        value: Number(statMatch[1]).toFixed(1),
        stat: normalizeStatLabel(statMatch[2]),
      });
    }

    if (stats.length === 0) {
      continue;
    }

    records.push({ season, stats });
  }

  return records;
}

function isSeasonAllowed(season) {
  const startYear = Number((season || "").split("-")[0]);
  return Number.isFinite(startYear) && startYear >= 2023;
}

function extractArticlePointFacts(articleText) {
  const facts = [];
  const regex = /([A-Z][a-z]+(?:[-' ]+[A-Z][a-z]+)+)\s+(?:scored|had|added|posted|finished with)\s+(\d{1,2})\s+points/g;

  for (const match of articleText.matchAll(regex)) {
    const playerName = match[1].replace(/\s+/g, " ").trim();
    const points = Number(match[2]);

    if (!playerName || Number.isNaN(points)) {
      continue;
    }

    // Avoid obvious non-player entities.
    if (/(Southern Oregon|Raiders|Conference|Tournament)/i.test(playerName)) {
      continue;
    }

    facts.push({ playerName, points });
  }

  return facts;
}

function normalizeStoryStatLabel(rawLabel) {
  const label = (rawLabel || "").toLowerCase();
  if (label.startsWith("point")) return "points";
  if (label.startsWith("stroke")) return "strokes";
  if (label.startsWith("rebound")) return "rebounds";
  if (label.startsWith("assist")) return "assists";
  if (label.startsWith("pin")) return "pins";
  if (label.startsWith("kill")) return "kills";
  if (label.startsWith("ace")) return "aces";
  if (label.startsWith("dig")) return "digs";
  if (label.startsWith("second")) return "seconds";
  if (label.startsWith("minute")) return "minutes";
  if (label.startsWith("meter")) return "meters";
  if (label.startsWith("win")) return "wins";
  return label;
}

function extractArticleNumericStatFacts(articleText) {
  const facts = [];
  const regex = /([A-Z][a-z]+(?:[-' ]+[A-Z][a-z]+)+)\s+(?:scored|had|added|posted|finished with|recorded|carded|shot|ran)\s+(\d{1,3}(?:\.\d+)?)\s+(points?|strokes?|wins?|rebounds?|assists?|pins?|kills?|aces?|digs?|seconds?|minutes?|meters?)/gi;

  for (const match of articleText.matchAll(regex)) {
    const playerName = match[1].replace(/\s+/g, " ").trim();
    const value = match[2];
    const stat = normalizeStoryStatLabel(match[3]);

    if (!playerName || !value || !stat) {
      continue;
    }

    if (/(Southern Oregon|Raiders|Conference|Tournament)/i.test(playerName)) {
      continue;
    }

    facts.push({
      playerName,
      value,
      stat,
      fact: `${value} ${stat}`,
    });
  }

  return facts;
}

function buildOptionsFromPool(correct, pool, rotateSeed) {
  const candidatePool = unique(pool.filter((item) => item && item !== correct));
  if (candidatePool.length < 3) {
    return null;
  }

  const distractors = [];
  const start = Math.abs(rotateSeed || 0) % candidatePool.length;

  for (let i = 0; i < candidatePool.length && distractors.length < 3; i += 1) {
    distractors.push(candidatePool[(start + i) % candidatePool.length]);
  }

  const options = [correct, ...distractors];
  const shift = rotateSeed % 4;
  return options.map((_, index) => options[(index + shift) % 4]);
}

function buildOptions(correct, allSports) {
  const distractors = allSports.filter((item) => item !== correct).slice(0, 3);
  const options = [correct, ...distractors];

  if (options.length < 4) {
    return null;
  }

  // Rotate the correct answer position for better variety while staying deterministic.
  const shift = correct.length % 4;
  return options.map((_, index) => options[(index + shift) % 4]);
}

function toCorrectOption(options, correctValue) {
  const index = options.indexOf(correctValue);
  return ["A", "B", "C", "D"][index];
}

function deterministicSeed(...parts) {
  const text = parts.filter(Boolean).join("|");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildQuestions(newsLinks, sportSlugs) {
  const sports = sportSlugs.map((slug) => ({ slug, name: humanizeSlug(slug) }));
  const monthPool = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const questions = [];

  const relevantStories = newsLinks.filter((story) => isRelevantStory(story, sportSlugs));

  for (const story of relevantStories) {
    const date = parseStoryDate(story.href);
    if (!date) {
      continue;
    }

    const sportSlug = detectSportSlugFromStory(story.href, sportSlugs);
    if (!sportSlug) {
      continue;
    }

    const correctSport = sports.find((sport) => sport.slug === sportSlug)?.name;
    if (!correctSport) {
      continue;
    }

    const month = monthName(date.month);
    if (month) {
      const monthOptions = buildOptionsFromPool(month, monthPool, story.title.length + 5);
      if (monthOptions) {
        questions.push({
          text: `According to souraiders.com, in which month was the story "${story.title}" published?`,
          optionA: monthOptions[0],
          optionB: monthOptions[1],
          optionC: monthOptions[2],
          optionD: monthOptions[3],
          correctOption: toCorrectOption(monthOptions, month),
          sport: correctSport,
          category: CATEGORY_STORY,
          points: 10,
        });
      }
    }

    const yearOptions = [date.year, date.year - 1, date.year - 2, date.year + 1]
      .map(String)
      .filter((value, index, all) => all.indexOf(value) === index);

    if (yearOptions.length === 4) {
      const rot = story.title.length % 4;
      const options = yearOptions.map((_, index) => yearOptions[(index + rot) % 4]);

      questions.push({
        text: `According to souraiders.com, in which year was the story "${story.title}" published?`,
        optionA: options[0],
        optionB: options[1],
        optionC: options[2],
        optionD: options[3],
        correctOption: toCorrectOption(options, String(date.year)),
        sport: correctSport,
        category: CATEGORY_STORY,
        points: 10,
      });
    }

    const optionValues = buildOptions(
      correctSport,
      sports
        .map((sport) => sport.name)
        .sort((a, b) => a.localeCompare(b)),
    );

    if (!optionValues) {
      continue;
    }

    questions.push({
      text: `On souraiders.com, the story "${story.title}" is associated with which SOU sport?`,
      optionA: optionValues[0],
      optionB: optionValues[1],
      optionC: optionValues[2],
      optionD: optionValues[3],
      correctOption: toCorrectOption(optionValues, correctSport),
      sport: correctSport,
      category: CATEGORY_STORY,
      points: 10,
    });

    if (questions.length >= 60) {
      break;
    }
  }

  return questions;
}

function buildPlayerQuestions(players) {
  const questions = [];

  const positions = unique(players.map((p) => p.position).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const hometowns = unique(players.map((p) => p.hometown).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const classes = unique(players.map((p) => p.className).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const highSchools = unique(players.map((p) => p.highSchool).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const prevSchools = unique(players.map((p) => p.prevSchool).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const statFacts = unique(players.flatMap((p) => p.statsFacts || []).filter(Boolean));

  for (const player of players) {
    if (player.position) {
      const options = buildOptionsFromPool(player.position, positions, player.playerName.length);
      if (options) {
        questions.push({
          text: `On souraiders.com, which position is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.position),
          sport: player.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }
    }

    if (player.hometown) {
      const options = buildOptionsFromPool(player.hometown, hometowns, player.playerName.length + 1);
      if (options) {
        questions.push({
          text: `According to the SOU roster page, what hometown is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.hometown),
          sport: player.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }
    }

    if (player.className) {
      const options = buildOptionsFromPool(player.className, classes, player.playerName.length + 2);
      if (options) {
        questions.push({
          text: `What class designation is listed on souraiders.com for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.className),
          sport: player.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }
    }

    if (player.highSchool) {
      const options = buildOptionsFromPool(player.highSchool, highSchools, player.playerName.length + 6);
      if (options) {
        questions.push({
          text: `Which high school is listed for ${player.playerName} on souraiders.com?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.highSchool),
          sport: player.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }
    }

    if (player.prevSchool) {
      const options = buildOptionsFromPool(player.prevSchool, prevSchools, player.playerName.length + 7);
      if (options) {
        questions.push({
          text: `Which previous school is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.prevSchool),
          sport: player.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }
    }

    if (player.statsFacts && player.statsFacts.length > 0) {
      const correctFact = player.statsFacts[0];
      const options = buildOptionsFromPool(correctFact, statFacts, player.playerName.length + 3);
      if (options) {
        questions.push({
          text: `Which of these stat lines appears in ${player.playerName}'s souraiders.com bio?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, correctFact),
          sport: player.sportName,
          category: CATEGORY_STATS,
          points: 15,
        });
      }
    }
  }

  return questions;
}

function dedupeQuestions(questions) {
  const deduped = [];
  const seen = new Set();

  for (const question of questions) {
    if (!question.text || seen.has(question.text)) {
      continue;
    }

    seen.add(question.text);
    deduped.push(question);
  }

  return deduped;
}

function classifyBasketballQuestion(question) {
  if (question.category === CATEGORY_ROSTER) {
    return "roster";
  }

  if (question.category === CATEGORY_BIO) {
    return "bio";
  }

  if (question.category === CATEGORY_STORY) {
    return "story";
  }

  const text = (question.text || "").toLowerCase();

  if (text.includes("career ")) {
    return "careerTotals";
  }

  if (text.includes("season-high")) {
    return "seasonHighs";
  }

  if (text.includes("how many total") || (text.includes(" recorded ") && text.includes(" total "))) {
    return "seasonTotals";
  }

  return "seasonAverages";
}

function buildBalancedQuestionSet(questions, limit = 500) {
  const isYearInSchoolQuestion = (question) => {
    const text = (question.text || "").toLowerCase();
    return /\b(freshman|sophomore|junior|senior|redshirt\w*)\b/.test(text) || text.includes("class designation");
  };

  const subtypeOrder = ["roster", "bio", "story", "seasonAverages", "seasonTotals", "seasonHighs", "careerTotals"];
  const subtypeTargets = {
    roster: 80,
    bio: 120,
    story: 20,
    seasonAverages: 70,
    seasonTotals: 90,
    seasonHighs: 60,
    careerTotals: 60,
  };

  const grouped = Object.fromEntries(subtypeOrder.map((subtype) => [subtype, []]));

  for (const question of dedupeQuestions(questions)) {
    if (isYearInSchoolQuestion(question)) {
      continue;
    }

    const subtype = classifyBasketballQuestion(question);
    if (!grouped[subtype]) {
      grouped[subtype] = [];
    }
    grouped[subtype].push(question);
  }

  const selected = [];

  for (const subtype of subtypeOrder) {
    selected.push(...grouped[subtype].splice(0, subtypeTargets[subtype] || 0));
  }

  while (selected.length < limit) {
    let addedAny = false;

    for (const subtype of subtypeOrder) {
      const nextQuestion = grouped[subtype].shift();
      if (!nextQuestion) {
        continue;
      }

      selected.push(nextQuestion);
      addedAny = true;

      if (selected.length >= limit) {
        break;
      }
    }

    if (!addedAny) {
      break;
    }
  }

  return selected.slice(0, limit);
}

function hasPerGameLanguage(text) {
  return /\bper game\b|\baverag(?:e|ed|es|ing)\b/i.test(text || "");
}

function enforceStructuredStatsLanguage(questions) {
  return questions.filter((question) => {
    if (!hasPerGameLanguage(question.text)) {
      return true;
    }

    return question._structuredStatsSource === true;
  });
}

const SPORT_RELEVANCE_RULES = [
  {
    pattern: /\b(under par|over par|birdie|eagle|bogey|stroke average|low round|fairway|hole-in-one|greens? in regulation)\b/i,
    allowedSports: ["Golf"],
  },
  {
    pattern: /\b(kills?|digs?|set assists?|service aces?|attack percentage|blocks per set)\b/i,
    allowedSports: ["Womens Volleyball", "Beach Volleyball"],
  },
  {
    pattern: /\b(touchdown(?:s| passes?)?|passing yards?|rushing yards?|quarterback|field goals?|sacks?)\b/i,
    allowedSports: ["Football"],
  },
  {
    pattern: /\b(takedowns?|pins?|falls?|weight class|decision win|major decision)\b/i,
    allowedSports: ["Wrestling", "Womens Wrestling"],
  },
  {
    pattern: /\b(rbis?|innings pitched|earned run average|era\b|home runs?)\b/i,
    allowedSports: ["Softball"],
  },
  {
    pattern: /\b(5k|6k|8k|10k|race time)\b/i,
    allowedSports: ["Cross Country", "Track and Field"],
  },
  {
    pattern: /\b(hurdles?|relay|pole vault|long jump|triple jump|shot put|discus|javelin)\b/i,
    allowedSports: ["Track and Field"],
  },
];

function questionTextBlob(question) {
  return [question.text, question.optionA, question.optionB, question.optionC, question.optionD]
    .filter(Boolean)
    .join(" ");
}

function isQuestionSportRelevant(question) {
  const sport = question.sport || "";
  const blob = questionTextBlob(question);

  for (const rule of SPORT_RELEVANCE_RULES) {
    if (rule.pattern.test(blob) && !rule.allowedSports.includes(sport)) {
      return false;
    }
  }

  return true;
}

function enforceSportRelevance(questions) {
  const filtered = questions.filter(isQuestionSportRelevant);
  const removed = questions.length - filtered.length;
  if (removed > 0) {
    console.log(`Filtered out ${removed} off-sport questions via relevance guard.`);
  }
  return filtered;
}

function stripInternalQuestionFields(questions) {
  return questions.map(({ _structuredStatsSource, ...question }) => question);
}

function extractBasketballRosterArchiveUrls(rosterHtml, sportSlug, config) {
  const urls = new Set();
  const regex = new RegExp(`(?:https?:\\/\\/souraiders\\.com)?(\\/sports\\/${escapeRegExp(sportSlug)}\\/roster\\/(\\d{4}(?:-\\d{2})?))`, "gi");

  for (const match of rosterHtml.matchAll(regex)) {
    const path = match[1];
    const season = match[2];
    const startYear = Number(String(season).split("-")[0]);
    if (!Number.isFinite(startYear) || startYear < config.archiveYearMin || startYear > config.archiveYearMax) {
      continue;
    }

    urls.add(`${BASE_URL}${path}`);
  }

  return [...urls].sort((a, b) => a.localeCompare(b));
}

function extractRosterSeasonFromUrl(url) {
  const match = url.match(/\/roster\/(\d{4}(?:-\d{2})?)$/i);
  return match ? match[1] : null;
}

function seasonStartYear(season) {
  const startYear = Number((season || "").split("-")[0]);
  return Number.isFinite(startYear) ? startYear : -1;
}

function buildUniqueValueOwnerMap(players, key) {
  const owners = new Map();
  const duplicates = new Set();

  for (const player of players) {
    const value = player[key];
    if (!value) {
      continue;
    }

    if (owners.has(value) && owners.get(value) !== player.playerName) {
      duplicates.add(value);
      continue;
    }

    owners.set(value, player.playerName);
  }

  for (const value of duplicates) {
    owners.delete(value);
  }

  return owners;
}

function buildBasketballQuestions(players, storyFacts, optionPlayerPool = [], config) {
  const storyQuestions = [];
  const validPlayers = new Set(players.map((player) => player.playerName));
  const filteredFacts = storyFacts.filter((fact) => validPlayers.size === 0 || validPlayers.has(fact.playerName));
  const pointFacts = filteredFacts.filter((fact) => typeof fact.points === "number");
  const pointPool = unique(pointFacts.map((fact) => String(fact.points)));

  for (const fact of pointFacts) {
    const storySeed = deterministicSeed("story-points", fact.playerName, String(fact.points), fact.storyTitle);
    const options = buildOptionsFromPool(String(fact.points), pointPool, storySeed);
    if (!options) {
      continue;
    }

    storyQuestions.push({
      text: `In the souraiders.com story "${fact.storyTitle}", how many points did ${fact.playerName} score?`,
      optionA: options[0],
      optionB: options[1],
      optionC: options[2],
      optionD: options[3],
      correctOption: toCorrectOption(options, String(fact.points)),
      sport: config.sportName,
      category: CATEGORY_STORY,
      points: 15,
    });
  }

  const numericFacts = filteredFacts.filter((fact) => fact.fact && fact.stat && fact.value);
  const statValuePools = new Map();
  for (const fact of numericFacts) {
    const existing = statValuePools.get(fact.stat) || [];
    existing.push(fact.fact);
    statValuePools.set(fact.stat, unique(existing));
  }

  for (const fact of numericFacts) {
    const pool = statValuePools.get(fact.stat) || [];
    const options = buildOptionsFromPool(fact.fact, pool, deterministicSeed("story-stat-fact", fact.playerName, fact.fact, fact.storyTitle));
    if (!options) {
      continue;
    }

    storyQuestions.push({
      text: `In the souraiders.com story "${fact.storyTitle}", what ${fact.stat} total is credited to ${fact.playerName}?`,
      optionA: options[0],
      optionB: options[1],
      optionC: options[2],
      optionD: options[3],
      correctOption: toCorrectOption(options, fact.fact),
      sport: config.sportName,
      category: CATEGORY_STORY,
      points: 15,
    });
  }

  return dedupeQuestions(storyQuestions);
}

function buildBasketballProfileQuestions(players, config) {
  const questions = [];
  const playerPool = unique(players.map((player) => player.playerName)).sort((a, b) => a.localeCompare(b));
  const positionPool = unique(players.map((player) => player.position).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const hometownPool = unique(players.map((player) => player.hometown).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const highSchoolPool = unique(players.map((player) => player.highSchool).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const prevSchoolPool = unique(players.map((player) => player.prevSchool).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const heightPool = unique(players.map((player) => player.height).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const weightPool = unique(players.map((player) => player.weight).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const jerseyNumberPool = unique(players.map((player) => player.jerseyNumber).filter(Boolean)).sort((a, b) => Number(a) - Number(b));
  const accoladePool = unique(players.flatMap((player) => player.preSOUAccolades || []).filter(Boolean)).sort((a, b) => a.localeCompare(b));
  const majorPool = unique(players.map((player) => player.major).filter(Boolean)).sort((a, b) => a.localeCompare(b));

  const hometownOwners = buildUniqueValueOwnerMap(players, "hometown");
  const highSchoolOwners = buildUniqueValueOwnerMap(players, "highSchool");
  const prevSchoolOwners = buildUniqueValueOwnerMap(players, "prevSchool");
  const jerseyNumberOwners = buildUniqueValueOwnerMap(players, "jerseyNumber");
  const accoladeOwners = new Map();

  for (const player of players) {
    for (const accolade of player.preSOUAccolades || []) {
      if (accoladeOwners.has(accolade) && accoladeOwners.get(accolade) !== player.playerName) {
        accoladeOwners.set(accolade, null);
        continue;
      }

      accoladeOwners.set(accolade, player.playerName);
    }
  }

  for (const player of players) {
    const baseSeed = deterministicSeed("profile", player.playerName, player.rosterSeason || "latest");

    if (player.jerseyNumber) {
      const options = buildOptionsFromPool(player.jerseyNumber, jerseyNumberPool, deterministicSeed(baseSeed, "jersey-number"));
      if (options) {
        questions.push({
          text: `On souraiders.com, what jersey number is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.jerseyNumber),
          sport: config.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }

      if (jerseyNumberOwners.get(player.jerseyNumber) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "jersey-owner"));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel} is listed with jersey number ${player.jerseyNumber} on souraiders.com?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_ROSTER,
            points: 10,
          });
        }
      }
    }

    if (player.position) {
      const options = buildOptionsFromPool(player.position, positionPool, deterministicSeed(baseSeed, "position"));
      if (options) {
        questions.push({
          text: `On souraiders.com, which position is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.position),
          sport: config.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }
    }

    if (player.hometown) {
      const options = buildOptionsFromPool(player.hometown, hometownPool, deterministicSeed(baseSeed, "hometown"));
      if (options) {
        questions.push({
          text: `According to the SOU roster page, what hometown is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.hometown),
          sport: config.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }

      if (hometownOwners.get(player.hometown) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "hometown-owner"));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel} is listed from ${player.hometown}?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_ROSTER,
            points: 10,
          });
        }
      }
    }

    if (player.height) {
      const options = buildOptionsFromPool(player.height, heightPool, deterministicSeed(baseSeed, "height"));
      if (options) {
        questions.push({
          text: `What height is listed on souraiders.com for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.height),
          sport: config.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }
    }

    if (player.weight) {
      const options = buildOptionsFromPool(player.weight, weightPool, deterministicSeed(baseSeed, "weight"));
      if (options) {
        questions.push({
          text: `What weight is listed on souraiders.com for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.weight),
          sport: config.sportName,
          category: CATEGORY_ROSTER,
          points: 10,
        });
      }
    }

    if (player.highSchool) {
      const options = buildOptionsFromPool(player.highSchool, highSchoolPool, deterministicSeed(baseSeed, "high-school"));
      if (options) {
        questions.push({
          text: `Which high school is listed for ${player.playerName} on souraiders.com?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.highSchool),
          sport: config.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }

      if (highSchoolOwners.get(player.highSchool) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "high-school-owner"));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel} is listed as a graduate of ${player.highSchool}?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_BIO,
            points: 10,
          });
        }
      }
    }

    if (player.prevSchool) {
      const options = buildOptionsFromPool(player.prevSchool, prevSchoolPool, deterministicSeed(baseSeed, "prev-school"));
      if (options) {
        questions.push({
          text: `Which previous school is listed for ${player.playerName}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.prevSchool),
          sport: config.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }

      if (prevSchoolOwners.get(player.prevSchool) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "prev-school-owner"));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel} transferred from ${player.prevSchool}, according to souraiders.com?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_BIO,
            points: 10,
          });
        }
      }
    }

    if (player.major) {
      const options = buildOptionsFromPool(player.major, majorPool, deterministicSeed(baseSeed, "major"));
      if (options) {
        questions.push({
          text: `According to the Personal section on souraiders.com, what is ${player.playerName} majoring in?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, player.major),
          sport: config.sportName,
          category: CATEGORY_BIO,
          points: 10,
        });
      }
    }

    for (const accolade of (player.preSOUAccolades || []).slice(0, 2)) {
      const options = buildOptionsFromPool(accolade, accoladePool, deterministicSeed(baseSeed, "accolade", accolade));
      if (options) {
        questions.push({
          text: `Before coming to SOU, which accomplishment is mentioned in ${player.playerName}'s souraiders.com bio?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, accolade),
          sport: config.sportName,
          category: CATEGORY_BIO,
          points: 15,
        });
      }

      if (accoladeOwners.get(accolade) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "accolade-owner", accolade));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel}'s bio mentions this pre-SOU accomplishment: "${accolade}"?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_BIO,
            points: 15,
          });
        }
      }
    }
  }

  return dedupeQuestions(questions);
}

function buildBioStatsFactQuestions(players, config) {
  const questions = [];
  const playerPool = unique(players.map((player) => player.playerName)).sort((a, b) => a.localeCompare(b));
  const statFacts = unique(players.flatMap((player) => player.statsFacts || []).filter(Boolean));

  const statFactOwners = new Map();
  for (const player of players) {
    for (const fact of player.statsFacts || []) {
      if (statFactOwners.has(fact) && statFactOwners.get(fact) !== player.playerName) {
        statFactOwners.set(fact, null);
        continue;
      }

      statFactOwners.set(fact, player.playerName);
    }
  }

  for (const player of players) {
    const facts = (player.statsFacts || []).slice(0, 6);
    const baseSeed = deterministicSeed("bio-stats", player.playerName, player.rosterSeason || "latest");

    for (const fact of facts) {
      const factOptions = buildOptionsFromPool(fact, statFacts, deterministicSeed(baseSeed, "fact", fact));
      if (factOptions) {
        questions.push({
          text: `According to the souraiders.com player bio, which stat fact is listed for ${player.playerName}?`,
          optionA: factOptions[0],
          optionB: factOptions[1],
          optionC: factOptions[2],
          optionD: factOptions[3],
          correctOption: toCorrectOption(factOptions, fact),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 15,
        });
      }

      if (statFactOwners.get(fact) === player.playerName) {
        const playerOptions = buildOptionsFromPool(player.playerName, playerPool, deterministicSeed(baseSeed, "fact-owner", fact));
        if (playerOptions) {
          questions.push({
            text: `Which ${config.playerLabel} has this souraiders.com bio stat fact: ${fact}?`,
            optionA: playerOptions[0],
            optionB: playerOptions[1],
            optionC: playerOptions[2],
            optionD: playerOptions[3],
            correctOption: toCorrectOption(playerOptions, player.playerName),
            sport: config.sportName,
            category: CATEGORY_STATS,
            points: 15,
          });
        }
      }
    }
  }

  return dedupeQuestions(questions);
}

function buildBasketballServiceStatsQuestions(statSeasons, playerPool, careerStatEntries = [], config) {
  const seasonTotalQuestions = [];
  const seasonHighQuestions = [];
  const careerQuestions = [];
  const numericStatKeys = (config.statMetrics || []).map((metric) => [metric.key, metric.label, metric.highStat]);

  const totalsPoolByKey = Object.fromEntries(
    numericStatKeys.map(([key]) => [key, unique(statSeasons.map((entry) => entry.totals?.[key]).filter(Boolean))]),
  );

  const highRows = statSeasons.flatMap((entry) =>
    (entry.highs || [])
      .filter((high) => numericStatKeys.some(([, , highStat]) => highStat && highStat.toLowerCase() === String(high.stat).toLowerCase()))
      .map((high) => ({ ...high, playerName: entry.playerName, season: entry.season })),
  );

  const highValuePoolByStat = new Map();
  for (const row of highRows) {
    const existing = highValuePoolByStat.get(row.stat) || [];
    existing.push(row.value);
    highValuePoolByStat.set(row.stat, unique(existing));
  }

  for (const entry of statSeasons) {
    const baseSeed = deterministicSeed("service-stats", entry.playerName, entry.season);

    for (const [key, label] of numericStatKeys) {
      const correctValue = entry.totals?.[key];
      const pool = totalsPoolByKey[key] || [];
      const valueSeed = deterministicSeed(baseSeed, key, correctValue);
      const options = buildOptionsFromPool(correctValue, pool, valueSeed);

      if (correctValue && options) {
        seasonTotalQuestions.push({
          text: `According to the souraiders.com stats tab, how many total ${label} did ${entry.playerName} record in ${entry.season}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, correctValue),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 15,
          _structuredStatsSource: true,
        });
      }

      const playerOptions = buildOptionsFromPool(entry.playerName, playerPool, deterministicSeed(baseSeed, `${key}-player`, correctValue));
      if (correctValue && playerOptions) {
        seasonTotalQuestions.push({
          text: `Which ${config.playerLabel} recorded ${correctValue} total ${label} in ${entry.season}, according to the souraiders.com stats tab?`,
          optionA: playerOptions[0],
          optionB: playerOptions[1],
          optionC: playerOptions[2],
          optionD: playerOptions[3],
          correctOption: toCorrectOption(playerOptions, entry.playerName),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 15,
          _structuredStatsSource: true,
        });
      }
    }

    for (const high of (entry.highs || []).filter((row) => numericStatKeys.some(([, , highStat]) => highStat && highStat.toLowerCase() === String(row.stat).toLowerCase()))) {
      const pool = highValuePoolByStat.get(high.stat) || [];
      const options = buildOptionsFromPool(high.value, pool, deterministicSeed(baseSeed, "season-high", high.stat, high.value));
      if (options) {
        seasonHighQuestions.push({
          text: `According to the souraiders.com stats tab, what was ${entry.playerName}'s season-high ${high.stat.toLowerCase()} total in ${entry.season}?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, high.value),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 15,
          _structuredStatsSource: true,
        });
      }
    }
  }

  const careerPoolByKey = Object.fromEntries(
    numericStatKeys.map(([key]) => [key, unique(careerStatEntries.map((entry) => entry.totals[key]).filter(Boolean))]),
  );

  for (const entry of careerStatEntries) {
    const baseSeed = deterministicSeed("career-window", entry.playerName);

    for (const [key, label] of numericStatKeys) {
      const correctValue = entry.totals[key];
      if (!correctValue) {
        continue;
      }

      const options = buildOptionsFromPool(correctValue, careerPoolByKey[key] || [], deterministicSeed(baseSeed, key, correctValue));
      if (options) {
        const promptLead = entry.source === "career-tab"
          ? "According to the souraiders.com Career Statistics tab"
          : `Using the souraiders.com stats-tab Total row for ${entry.season}`;
        careerQuestions.push({
          text: `${promptLead}, how many career ${label} did ${entry.playerName} record?`,
          optionA: options[0],
          optionB: options[1],
          optionC: options[2],
          optionD: options[3],
          correctOption: toCorrectOption(options, correctValue),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 20,
          _structuredStatsSource: true,
        });
      }

      const playerOptions = buildOptionsFromPool(entry.playerName, playerPool, deterministicSeed(baseSeed, `${key}-owner`, correctValue));
      if (playerOptions) {
        const promptTail = entry.source === "career-tab"
          ? "according to the souraiders.com Career Statistics tab"
          : `using the souraiders.com stats-tab Total row for ${entry.season}`;
        careerQuestions.push({
          text: `Which ${config.playerLabel} recorded ${correctValue} career ${label} ${promptTail}?`,
          optionA: playerOptions[0],
          optionB: playerOptions[1],
          optionC: playerOptions[2],
          optionD: playerOptions[3],
          correctOption: toCorrectOption(playerOptions, entry.playerName),
          sport: config.sportName,
          category: CATEGORY_STATS,
          points: 20,
          _structuredStatsSource: true,
        });
      }
    }
  }

  return dedupeQuestions([...careerQuestions, ...seasonTotalQuestions, ...seasonHighQuestions]);
}

async function scrapeRosterPlayers(homeHtml) {
  const rosterUrls = extractRosterUrls(homeHtml).slice(0, 8);
  const rosterResults = await Promise.allSettled(rosterUrls.map((url) => fetchHtml(url)));
  const playerProfileLinks = new Set();

  for (const result of rosterResults) {
    if (result.status !== "fulfilled") {
      continue;
    }

    for (const link of extractPlayerProfileLinks(result.value)) {
      playerProfileLinks.add(link);
    }
  }

  const profileUrls = [...playerProfileLinks].slice(0, 80);
  const profiles = await Promise.allSettled(profileUrls.map((url) => fetchHtml(url)));

  const players = [];
  for (let i = 0; i < profiles.length; i += 1) {
    const result = profiles[i];
    if (result.status !== "fulfilled") {
      continue;
    }

    const url = profileUrls[i];
    const parsed = parsePlayerFromUrl(url);
    if (!parsed) {
      continue;
    }

    const html = result.value;
    const text = stripTags(html);
    const profileDetails = parsePlayerDetailsFromText(text);
    const bio = parseBiographyText(html) || "";

    players.push({
      ...parsed,
      position: profileDetails.Position || null,
      className: profileDetails.Class || null,
      hometown: profileDetails.Hometown || null,
      highSchool: profileDetails["High School"] || null,
      prevSchool: profileDetails["Prev School"] || null,
      bio,
      statsFacts: extractStatsFacts(bio),
    });
  }

  return players;
}

async function scrapeBasketballProgramQuestions(config) {
  const [rosterHtml, sportHtml] = await Promise.all([
    fetchHtml(config.rosterUrl),
    fetchHtml(config.sportUrl),
  ]);

  const archiveRosterUrls = extractBasketballRosterArchiveUrls(rosterHtml, config.slug, config);
  const archiveRosterPages = await Promise.allSettled(archiveRosterUrls.map((url) => fetchHtml(url)));
  const seasonProfileEntries = [];

  for (let i = 0; i < archiveRosterPages.length; i += 1) {
    const result = archiveRosterPages[i];
    if (result.status !== "fulfilled") {
      continue;
    }

    const rosterSeason = extractRosterSeasonFromUrl(archiveRosterUrls[i]);
    const archiveProfileLinks = extractPlayerProfileLinks(result.value);
    const uniqueLinks = unique(archiveProfileLinks);

    for (const link of uniqueLinks) {
      seasonProfileEntries.push({ url: link, rosterSeason });
    }
  }

  const profileResults = await Promise.allSettled(seasonProfileEntries.map((entry) => fetchHtml(entry.url)));
  const latestPlayersByName = new Map();
  const statsRequestEntries = [];
  const careerRequestByPlayer = new Map();

  for (let i = 0; i < profileResults.length; i += 1) {
    const result = profileResults[i];
    if (result.status !== "fulfilled") {
      continue;
    }

    const entry = seasonProfileEntries[i];
    const parsed = parsePlayerFromUrl(entry.url);
    if (!parsed || parsed.sportSlug !== config.slug) {
      continue;
    }

    const html = result.value;
    const text = stripTags(html);
    const details = parsePlayerDetailsFromText(text);
    const headerDetails = parsePlayerHeaderDetails(text, parsed.playerName);
    const bio = parseBiographyText(html) || "";
    const priorToSOUSection = extractBioSection(bio, "Prior to SOU");
    const highSchoolSection = extractBioSection(bio, "High School");
    const personalSection = extractBioSection(bio, "Personal");
    const player = {
      ...parsed,
      rosterSeason: entry.rosterSeason,
      jerseyNumber: headerDetails.jerseyNumber,
      position: details.Position || null,
      className: details.Class || null,
      height: details.Height || null,
      weight: details.Weight || null,
      hometown: details.Hometown || null,
      highSchool: details["High School"] || null,
      prevSchool: details["Prev School"] || null,
      bio,
      priorToSOUSection,
      highSchoolSection,
      personalSection,
      major: extractMajor(personalSection),
      preSOUAccolades: extractAccoladePhrases([priorToSOUSection, highSchoolSection].filter(Boolean).join(" ... ")),
      statsFacts: extractStatsFacts(bio),
    };

    for (const params of extractStatsRequestParams(html)) {
      const season = config.seasonLabelFromYear(params.year);
      if (!isSeasonAllowed(season)) {
        continue;
      }

      statsRequestEntries.push({
        playerName: player.playerName,
        season,
        params,
      });

      const existingCareer = careerRequestByPlayer.get(player.playerName);
      if (!existingCareer || params.year > existingCareer.year) {
        careerRequestByPlayer.set(player.playerName, {
          playerName: player.playerName,
          rpId: params.rp_id,
          profileUrl: entry.url,
          year: params.year,
        });
      }
    }

    const existing = latestPlayersByName.get(player.playerName);
    if (!existing || seasonStartYear(player.rosterSeason) > seasonStartYear(existing.rosterSeason)) {
      latestPlayersByName.set(player.playerName, player);
    }
  }

  const allPlayers = [...latestPlayersByName.values()];
  const allPlayerNames = new Set(allPlayers.map((player) => player.playerName));
  const uniqueStatsRequests = [];
  const seenStatsKeys = new Set();

  for (const entry of statsRequestEntries) {
    const key = `${entry.playerName}|${entry.season}|${entry.params.rp_id}`;
    if (seenStatsKeys.has(key)) {
      continue;
    }

    seenStatsKeys.add(key);
    uniqueStatsRequests.push(entry);
  }

  const statsResponses = await Promise.allSettled(uniqueStatsRequests.map((entry) => fetchStatsResponse(entry.params)));
  const serviceStatSeasonsMap = new Map();

  for (let i = 0; i < statsResponses.length; i += 1) {
    const result = statsResponses[i];
    if (result.status !== "fulfilled") {
      continue;
    }

    const entry = uniqueStatsRequests[i];
    const totals = config.slug.includes("basketball") ? parseStatsTotals(result.value.current_stats) : null;
    const highs = parseSeasonHighs(result.value.gamehigh_stats);

    if (!totals && highs.length === 0) {
      continue;
    }

    serviceStatSeasonsMap.set(`${entry.playerName}|${entry.season}`, {
      playerName: entry.playerName,
      season: entry.season,
      totals,
      highs,
    });
  }

  const metricsWithSeasonPath = (config.statMetrics || []).filter((metric) => metric.seasonPath);
  const careerRequests = metricsWithSeasonPath.length > 0 ? [...careerRequestByPlayer.values()] : [];
  const careerResponses = await Promise.allSettled(
    careerRequests.map((entry) => fetchCareerStatsResponse(entry.rpId, entry.profileUrl, config.careerPath)),
  );
  const careerStatEntries = [];

  for (let i = 0; i < careerResponses.length; i += 1) {
    const result = careerResponses[i];
    if (result.status !== "fulfilled" || !result.value) {
      continue;
    }

    const totals = parseCareerTotalsFromCareerPayload(result.value, config);
    if (!totals) {
      continue;
    }

    careerStatEntries.push({
      playerName: careerRequests[i].playerName,
      totals,
      source: "career-tab",
    });

    for (const seasonEntry of extractSeasonTotalsFromCareerPayload(result.value, config)) {
      if (!isSeasonAllowed(seasonEntry.season)) {
        continue;
      }

      const key = `${careerRequests[i].playerName}|${seasonEntry.season}`;
      const existing = serviceStatSeasonsMap.get(key);
      serviceStatSeasonsMap.set(key, {
        playerName: careerRequests[i].playerName,
        season: seasonEntry.season,
        totals: seasonEntry.totals,
        highs: existing?.highs || [],
      });
    }
  }

  const serviceStatSeasons = [...serviceStatSeasonsMap.values()];

  const storyCandidates = [
    ...extractNewsLinks(sportHtml),
    ...extractNewsLinksFromStoryJson(sportHtml),
  ].filter((item) => config.storyPattern.test(item.href));

  const uniqueStories = [];
  const seenStoryUrls = new Set();
  for (const story of storyCandidates) {
    if (seenStoryUrls.has(story.href)) {
      continue;
    }
    seenStoryUrls.add(story.href);
    uniqueStories.push(story);
  }

  const storyPages = await Promise.allSettled(uniqueStories.slice(0, 30).map((story) => fetchHtml(story.href)));
  const storyFacts = [];

  for (let i = 0; i < storyPages.length; i += 1) {
    const result = storyPages[i];
    if (result.status !== "fulfilled") {
      continue;
    }

    const storyTitle = uniqueStories[i].title;
    const articleText = stripTags(result.value);
    const facts = [
      ...extractArticlePointFacts(articleText),
      ...extractArticleNumericStatFacts(articleText),
    ].map((fact) => ({
      ...fact,
      storyTitle,
    }));

    storyFacts.push(...facts);
  }

  const questions = buildBalancedQuestionSet([
    ...buildBasketballQuestions(allPlayers, storyFacts, [...allPlayerNames], config),
    ...buildBasketballServiceStatsQuestions(serviceStatSeasons, [...allPlayerNames], careerStatEntries, config),
    ...buildBioStatsFactQuestions(allPlayers, config),
    ...buildBasketballProfileQuestions(allPlayers, config),
  ], 500);

  const safeguardedQuestions = stripInternalQuestionFields(
    enforceSportRelevance(
      enforceStructuredStatsLanguage(questions),
    ),
  );

  if (safeguardedQuestions.length < 15) {
    throw new Error(`Not enough ${config.sportName} questions were generated.`);
  }

  return safeguardedQuestions;
}

async function scrapeSOURaidersQuestions() {
  const results = await Promise.allSettled(
    SPORT_PROGRAMS.map((program) => scrapeBasketballProgramQuestions(program)),
  );

  const questions = [];
  for (let i = 0; i < results.length; i += 1) {
    const result = results[i];
    if (result.status === "fulfilled") {
      questions.push(...result.value);
      continue;
    }

    console.warn(`Skipping ${SPORT_PROGRAMS[i].sportName}: ${result.reason?.message || result.reason}`);
  }

  return questions;
}

module.exports = {
  scrapeSOURaidersQuestions,
};
