const TOURNAMENT_ID = '2283563';
const TOURNAMENT_SLUG = 'fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027';

export const CRICHEROES_TOURNAMENT_URLS = {
  upcoming: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/upcoming-matches`,
  live: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/live-matches`,
  past: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/past-matches`,
  pointTable: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/point-table`,
};

const API_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'api-key': 'cr!CkH3r0s',
  'device-type': 'web',
  'udid': 'web-client-12345',
  'Accept': 'application/json',
};

const HTML_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toISTDate(isoStr) {
  if (!isoStr) return null;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
}

function formatDateIST(isoStr) {
  const ist = toISTDate(isoStr);
  if (!ist) return '--';
  const day = String(ist.getUTCDate()).padStart(2, '0');
  const month = MONTHS[ist.getUTCMonth()];
  const year = ist.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function formatTimeIST(isoStr) {
  const ist = toISTDate(isoStr);
  if (!ist) return '--';
  let hours = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm} IST`;
}

function resolveLogoUrl(logo) {
  if (!logo || typeof logo !== 'string') return '';
  const trimmed = logo.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://media.cricheroes.in/team_logo/${trimmed}`;
}

function buildMatchSlug(teamA, teamB) {
  return `${teamA || 'team-a'}-vs-${teamB || 'team-b'}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildCricHeroesMatchUrl(match, category) {
  const slug = buildMatchSlug(match.team_a, match.team_b);
  const subPath = category === 'past' ? 'scorecard' : category === 'live' ? 'live' : 'summary';
  return `https://cricheroes.com/scorecard/${match.match_id}/individual/${slug}/${subPath}`;
}

function normalizeMatch(raw, category) {
  const innA = Array.isArray(raw.team_a_innings) && raw.team_a_innings.length > 0 ? raw.team_a_innings[0] : null;
  const innB = Array.isArray(raw.team_b_innings) && raw.team_b_innings.length > 0 ? raw.team_b_innings[0] : null;
  const statusLabel = category === 'live' ? 'LIVE' : category === 'past' ? 'COMPLETED' : 'UPCOMING';

  return {
    id: raw.match_id,
    category,
    status: statusLabel,
    matchType: raw.match_type || 'Limited Overs',
    overs: raw.overs || 25,
    ballType: raw.ball_type || 'LEATHER',
    tournamentRound: raw.tournament_round_name || 'League Matches',
    dateTimeRaw: raw.match_start_time || '',
    date: formatDateIST(raw.match_start_time),
    time: formatTimeIST(raw.match_start_time),
    venue: raw.ground_name || 'Coimbatore Ground',
    city: raw.city_name || 'Coimbatore',
    isFCCMatch: Number(raw.team_a_id) === 4978895 || Number(raw.team_b_id) === 4978895,
    teamA: {
      id: raw.team_a_id,
      name: raw.team_a || 'Team A',
      logo: resolveLogoUrl(raw.team_a_logo),
      score: raw.team_a_summary || innA?.summary?.score || '',
      overs: innA?.overs_played || '',
      runs: innA?.total_run ?? null,
      wickets: innA?.total_wicket ?? null,
      runRate: innA?.summary?.rr || '',
    },
    teamB: {
      id: raw.team_b_id,
      name: raw.team_b || 'Team B',
      logo: resolveLogoUrl(raw.team_b_logo),
      score: raw.team_b_summary || innB?.summary?.score || '',
      overs: innB?.overs_played || '',
      runs: innB?.total_run ?? null,
      wickets: innB?.total_wicket ?? null,
      runRate: innB?.summary?.rr || '',
    },
    winningTeamId: raw.winning_team_id ? Number(raw.winning_team_id) : null,
    winningTeam: raw.winning_team || '',
    winBy: raw.win_by || '',
    matchResult: raw.match_result || '',
    result: raw.match_summary?.summary || '',
    toss: raw.toss_details || '',
    target: raw.match_summary?.target && raw.match_summary.target !== '-' ? raw.match_summary.target : '',
    requiredRunRate: raw.match_summary?.rrr && raw.match_summary.rrr !== '0.00' ? raw.match_summary.rrr : '',
    currentInning: raw.current_inning || 0,
    cricHeroesUrl: buildCricHeroesMatchUrl(raw, category),
  };
}

function extractMatchesFromSsrHtml(html) {
  const pushesAll = [...html.matchAll(/self\.__next_f\.push\(\[1,([\s\S]*?)\]\)/g)];
  let stream = '';
  for (const p of pushesAll) {
    try {
      stream += JSON.parse(`[${p[1]}]`)[0];
    } catch {
      stream += p[1];
    }
  }
  const marker = '{"matches":';
  const idx = stream.indexOf(marker);
  if (idx === -1) return null;

  const rest = stream.slice(idx);
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i];
    if (esc) { esc = false; continue; }
    if (c === '\\') { esc = true; continue; }
    if (c === '"') { inStr = !inStr; continue; }
    if (!inStr) {
      if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) {
          try {
            const parsed = JSON.parse(rest.slice(0, i + 1));
            const list = parsed?.matches?.data;
            if (Array.isArray(list)) return list;
            if (parsed?.matches?.status === false) return [];
            return null;
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

async function fetchCategoryViaApi(statusCode) {
  const all = [];
  let page = 1;
  while (page <= 5) {
    const url = `https://api.cricheroes.in/api/v1/match/get-tournament-matches/${statusCode}/-1/-1?pagesize=50&tournamentid=${TOURNAMENT_ID}&status=${statusCode}&divisionId=-1&pageno=${page}`;
    const res = await fetch(url, { headers: API_HEADERS, signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      throw new Error(`CricHeroes API HTTP ${res.status}`);
    }
    const json = await res.json();
    // CricHeroes returns code 20202 ("Check upcoming or past matches.") when 0 matches exist in a tab (e.g. Live)
    if (json.status === false && json.error?.code === 20202) {
      return [];
    }
    if (!json.status || !Array.isArray(json.data)) {
      throw new Error(json.error?.message || 'Unexpected CricHeroes API response');
    }
    all.push(...json.data);
    if (json.data.length < 50 || !json.page?.next) {
      break;
    }
    page++;
  }
  return all;
}

async function fetchCategoryViaSsr(category) {
  const url = CRICHEROES_TOURNAMENT_URLS[category];
  const res = await fetch(url, { headers: HTML_HEADERS, signal: AbortSignal.timeout(10000) });
  if (!res.ok) {
    throw new Error(`CricHeroes SSR HTTP ${res.status}`);
  }
  const html = await res.text();
  const extracted = extractMatchesFromSsrHtml(html);
  if (extracted === null) {
    throw new Error(`Could not parse CricHeroes ${category} page`);
  }
  return extracted;
}

async function fetchCategory(category, statusCode) {
  try {
    const raw = await fetchCategoryViaApi(statusCode);
    return { ok: true, source: 'api', matches: raw.map((m) => normalizeMatch(m, category)) };
  } catch (apiErr) {
    try {
      const raw = await fetchCategoryViaSsr(category);
      return { ok: true, source: 'ssr', matches: raw.map((m) => normalizeMatch(m, category)) };
    } catch (ssrErr) {
      return { ok: false, error: `${apiErr.message}; ${ssrErr.message}`, matches: [] };
    }
  }
}

async function fetchTournamentDetail() {
  try {
    const res = await fetch(
      `https://api.cricheroes.in/api/v1/tournament/get-tournament-detail/${TOURNAMENT_ID}`,
      { headers: API_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.status || !json.data) return null;
    const d = json.data;
    return {
      id: d.tournament_id,
      name: d.name,
      city: d.city_name || 'Coimbatore',
      totalTeams: Array.isArray(d.teams) && d.teams.length > 0 ? d.teams.length : 8,
      totalMatches: d.match_count || 28,
      ballType: d.ball_type || 'LEATHER',
      tournamentType: d.tournament_type || 'Limited Overs',
      logo: d.tournament_logo || '',
      teams: Array.isArray(d.teams) ? d.teams.map((t) => ({ id: t.team_id, name: t.team_name })) : [],
      grounds: Array.isArray(d.grounds) ? d.grounds.map((g) => g.ground_name) : [],
      counts: {
        upcoming: d.upcoming_matches_count ?? null,
        live: d.live_matches_count ?? 0,
        past: d.past_matches_count ?? null,
      },
    };
  } catch {
    return null;
  }
}

function normalizeStandingRow(row, logoByTeamId = {}) {
  const teamId = Number(row.team_id || row.TeamID);
  const netRrRaw = row.net_rr ?? row['Net RR'] ?? '0.000';
  return {
    teamId,
    teamName: row.team_name || row['Team Name'] || 'Team',
    logo: logoByTeamId[teamId] || '',
    matches: Number(row.matches ?? row.Matches ?? 0),
    won: Number(row.won ?? row.Won ?? 0),
    lost: Number(row.lost ?? row.Lost ?? 0),
    drawn: Number(row.drawn ?? row.Drawn ?? 0),
    tied: Number(row.tied ?? row.Tied ?? 0),
    noResult: Number(row.no_result ?? row['N/R'] ?? 0),
    points: Number(row.points ?? row.Points ?? 0),
    netRunRate: String(netRrRaw),
    forRunsOvers: row.for || row.For || '--',
    againstRunsOvers: row.against || row.Against || '--',
    last5: row.last_5 || row['Last 5'] || '',
    group: row.group || row.Group || 'League Matches',
  };
}

async function fetchPointsTable() {
  try {
    const res = await fetch(
      `https://api.cricheroes.in/api/v1/tournament/get-tournament-standing/${TOURNAMENT_ID}`,
      { headers: API_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) {
      throw new Error(`CricHeroes Standing API HTTP ${res.status}`);
    }
    const json = await res.json();
    if (!json.status || !Array.isArray(json.data)) {
      throw new Error(json.error?.message || 'Points table data unavailable');
    }
    return { ok: true, groups: json.data };
  } catch (err) {
    return { ok: false, error: err.message, groups: [] };
  }
}

export async function fetchTournamentPayload() {
  const [detail, upcomingRes, liveRes, pastRes, pointsTableRes] = await Promise.all([
    fetchTournamentDetail(),
    fetchCategory('upcoming', 2),
    fetchCategory('live', 1),
    fetchCategory('past', 3),
    fetchPointsTable(),
  ]);

  const logoByTeamId = {};
  for (const m of [...upcomingRes.matches, ...liveRes.matches, ...pastRes.matches]) {
    if (m.teamA?.id && m.teamA?.logo) logoByTeamId[Number(m.teamA.id)] = m.teamA.logo;
    if (m.teamB?.id && m.teamB?.logo) logoByTeamId[Number(m.teamB.id)] = m.teamB.logo;
  }

  const normalizedPointsGroups = (pointsTableRes.groups || []).map((grp) => ({
    group: grp.group || 'League Matches',
    standing: (grp.standing || []).map((row) => normalizeStandingRow(row, logoByTeamId)),
  }));

  const anySuccess = upcomingRes.ok || liveRes.ok || pastRes.ok || pointsTableRes.ok;
  return {
    ok: anySuccess,
    fetchedAt: new Date().toISOString(),
    sourceUrls: CRICHEROES_TOURNAMENT_URLS,
    detail,
    categories: {
      upcoming: upcomingRes,
      live: liveRes,
      past: pastRes,
    },
    pointsTable: {
      ok: pointsTableRes.ok,
      error: pointsTableRes.error || '',
      groups: normalizedPointsGroups,
    },
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');

  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const payload = await fetchTournamentPayload();
    const statusCode = payload.ok ? 200 : 502;
    return res.status(statusCode).json(payload);
  } catch (err) {
    return res.status(502).json({
      ok: false,
      fetchedAt: new Date().toISOString(),
      sourceUrls: CRICHEROES_TOURNAMENT_URLS,
      error: err.message || 'Failed to retrieve CricHeroes tournament data',
    });
  }
}
