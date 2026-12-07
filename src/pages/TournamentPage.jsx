import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Trophy,
  MapPin,
  Users,
  Calendar,
  RefreshCw,
  ExternalLink,
  Radio,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import FilterTabs from '../components/common/FilterTabs';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import TournamentMatchCard from '../components/tournament/TournamentMatchCard';
import tournamentService, {
  TOURNAMENT_METADATA,
  TOURNAMENT_SOURCE_URLS,
} from '../services/tournamentService';
import matchesFallback from '../data/matchesData';

const INTERNAL_COMPLETED_IDS = new Set(
  matchesFallback.filter((m) => m.type === 'completed').map((m) => Number(m.id))
);

export default function TournamentPage() {
  const [activeTab, setActiveTab] = useState('UPCOMING');
  const [searchQuery, setSearchQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payload, setPayload] = useState(null);
  const [fetchError, setFetchError] = useState('');

  const loadTournamentData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setFetchError('');

    try {
      const data = await tournamentService.getTournamentMatches();
      setPayload(data);
    } catch (err) {
      setFetchError(err.message || 'Unable to retrieve live CricHeroes tournament data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTournamentData(false);
  }, [loadTournamentData]);

  const categories = payload?.categories || {};
  const upcomingMatches = categories.upcoming?.matches || [];
  const liveMatches = categories.live?.matches || [];
  const pastMatches = categories.past?.matches || [];
  const participatingTeams = payload?.detail?.teams || [];

  const tabs = useMemo(
    () => [
      {
        id: 'UPCOMING',
        label: 'UPCOMING MATCHES',
        count: categories.upcoming?.ok ? upcomingMatches.length : null,
      },
      {
        id: 'LIVE',
        label: 'LIVE MATCHES',
        count: categories.live?.ok ? liveMatches.length : null,
      },
      {
        id: 'PAST',
        label: 'PAST MATCHES',
        count: categories.past?.ok ? pastMatches.length : null,
      },
    ],
    [categories, upcomingMatches.length, liveMatches.length, pastMatches.length]
  );

  const activeCategoryKey = activeTab.toLowerCase();
  const activeCategoryState = categories[activeCategoryKey];
  const activeRawList =
    activeTab === 'UPCOMING'
      ? upcomingMatches
      : activeTab === 'LIVE'
      ? liveMatches
      : pastMatches;

  const filteredMatches = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return activeRawList.filter((m) => {
      if (teamFilter === 'FCC' && !m.isFCCMatch) return false;
      if (teamFilter !== 'ALL' && teamFilter !== 'FCC') {
        const selectedId = Number(teamFilter);
        if (Number(m.teamA.id) !== selectedId && Number(m.teamB.id) !== selectedId) {
          return false;
        }
      }
      if (!q) return true;
      return (
        m.teamA.name.toLowerCase().includes(q) ||
        m.teamB.name.toLowerCase().includes(q) ||
        m.venue.toLowerCase().includes(q) ||
        m.date.toLowerCase().includes(q) ||
        (m.result && m.result.toLowerCase().includes(q))
      );
    });
  }, [activeRawList, searchQuery, teamFilter]);

  const activeSourceUrl = TOURNAMENT_SOURCE_URLS[activeCategoryKey];

  const lastSyncedLabel = payload?.fetchedAt
    ? new Date(payload.fetchedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const isCategoryFailed =
    !loading && (Boolean(fetchError) || (payload && activeCategoryState && !activeCategoryState.ok));

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-orange-400">
            <Trophy className="w-4 h-4 text-orange-500" />
            OFFICIAL LEAGUE TOURNAMENT
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white uppercase tracking-tight leading-tight">
            {TOURNAMENT_METADATA.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans max-w-3xl">
            Live schedules, in-progress match updates, completed results, and official CricHeroes scorecards for all 8 competing squads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {lastSyncedLabel && !fetchError && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Synced {lastSyncedLabel}
            </span>
          )}

          <button
            onClick={() => loadTournamentData(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-[#0d1424] hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-orange-400 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Live Data'}</span>
          </button>
        </div>
      </div>

      {/* Tournament Details Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 hover:border-orange-500/30 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <MapPin className="w-4 h-4 text-orange-400" />
            <span>Location</span>
          </div>
          <p className="font-display text-2xl font-bold text-white tracking-wide">
            {TOURNAMENT_METADATA.location}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 hover:border-orange-500/30 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Users className="w-4 h-4 text-amber-400" />
            <span>Total Teams</span>
          </div>
          <p className="font-mono text-2xl font-black text-amber-400">
            {TOURNAMENT_METADATA.totalTeams}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 hover:border-orange-500/30 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Total Matches</span>
          </div>
          <p className="font-mono text-2xl font-black text-orange-400">
            {TOURNAMENT_METADATA.totalMatches}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 hover:border-orange-500/30 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Tournament Period</span>
          </div>
          <p className="font-sans text-sm sm:text-base font-bold text-white leading-snug">
            {TOURNAMENT_METADATA.period}
          </p>
        </div>
      </div>

      {/* Participating Teams Strip (from live CricHeroes tournament detail when available) */}
      {participatingTeams.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0d1424] border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Competing Teams ({participatingTeams.length})
            </span>
            {teamFilter !== 'ALL' && (
              <button
                onClick={() => setTeamFilter('ALL')}
                className="text-xs font-bold text-orange-400 hover:text-orange-300 cursor-pointer"
              >
                Show All Teams
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {participatingTeams.map((team) => {
              const isSelected = String(teamFilter) === String(team.id);
              const isFCC = Number(team.id) === 4978895;
              return (
                <button
                  key={team.id}
                  onClick={() => setTeamFilter(isSelected ? 'ALL' : String(team.id))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-orange-500 text-white border-orange-400 shadow-sm'
                      : isFCC
                      ? 'bg-orange-500/10 text-orange-300 border-orange-500/30 hover:bg-orange-500/20'
                      : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {team.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Three Category Tabs & Filter Bar */}
      <div className="space-y-4 p-5 rounded-2xl bg-[#0d1424] border border-slate-800 shadow-xl">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <FilterTabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            size="md"
          />

          <div className="w-full lg:w-80">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search team, ground, date..."
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTeamFilter(teamFilter === 'FCC' ? 'ALL' : 'FCC')}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                teamFilter === 'FCC'
                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              Fahrenheit CC Matches Only
            </button>
            {liveMatches.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 font-bold">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {liveMatches.length} Live Now
              </span>
            )}
          </div>

          <a
            href={activeSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-orange-400 hover:text-orange-300 font-semibold transition-colors"
          >
            <span>Open Official CricHeroes Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Matches Display / Loading / Fallback */}
      {loading ? (
        <LoadingSkeleton type="match" count={3} />
      ) : isCategoryFailed ? (
        <div className="p-8 sm:p-10 rounded-2xl bg-[#0d1424] border border-amber-500/30 text-center space-y-5 shadow-xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <h3 className="font-display text-2xl font-bold uppercase text-white tracking-wide">
              Live CricHeroes Data Temporarily Unavailable
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              We could not retrieve live tournament match data right now. You can retry syncing or view the verified live schedule, scores, and scorecards directly on CricHeroes.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => loadTournamentData(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Live Sync</span>
            </button>

            <a
              href={TOURNAMENT_SOURCE_URLS.upcoming}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors"
            >
              <span>CricHeroes Upcoming</span>
              <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
            </a>

            <a
              href={TOURNAMENT_SOURCE_URLS.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors"
            >
              <span>CricHeroes Live</span>
              <ExternalLink className="w-3.5 h-3.5 text-red-400" />
            </a>

            <a
              href={TOURNAMENT_SOURCE_URLS.past}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors"
            >
              <span>CricHeroes Past</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>
        </div>
      ) : activeTab === 'LIVE' && filteredMatches.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#0d131f]/70 border border-slate-800 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <Radio className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white">
              No Live Tournament Matches Right Now
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              There are currently no matches in progress for Fahrenheit T25 League Tournament Season 1. Check the Upcoming Matches tab for the next fixtures or view CricHeroes directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setActiveTab('UPCOMING')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition-all cursor-pointer"
            >
              View Upcoming Matches
            </button>
            <a
              href={TOURNAMENT_SOURCE_URLS.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors"
            >
              <span>Check CricHeroes Live Page</span>
              <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
            </a>
          </div>
        </div>
      ) : filteredMatches.length > 0 ? (
        <div className="space-y-6">
          {filteredMatches.map((match, idx) => (
            <div
              key={match.id}
              style={{ animationDelay: `${Math.min(idx * 60, 480)}ms` }}
              className="animate-fade-in-up"
            >
              <TournamentMatchCard
                match={match}
                hasInternalScorecard={INTERNAL_COMPLETED_IDS.has(Number(match.id))}
              />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Tournament Matches Found"
          message="No tournament fixtures match your current search or team filter criteria."
          actionText="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setTeamFilter('ALL');
          }}
        />
      )}
    </div>
  );
}
