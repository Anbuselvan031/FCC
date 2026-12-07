import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Trophy,
  ExternalLink,
  Timer,
  Radio,
  ArrowRight,
  Target,
} from 'lucide-react';
import CountdownTimer from '../common/CountdownTimer';

function TeamCrest({ logo, name, isFCC, isWinner }) {
  const [imgError, setImgError] = useState(false);
  const initials = (name || 'TM')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const ringClass = isWinner
    ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
    : isFCC
    ? 'bg-gradient-to-tr from-orange-600 to-amber-500'
    : 'bg-slate-800 border border-slate-700';

  return (
    <div
      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full p-0.5 flex-shrink-0 shadow transition-transform duration-300 group-hover:scale-105 ${ringClass}`}
    >
      {logo && !imgError ? (
        <img
          src={logo}
          alt={name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover rounded-full bg-slate-900"
        />
      ) : (
        <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-xs sm:text-sm font-display font-bold text-orange-400">
          {initials || 'CC'}
        </div>
      )}
    </div>
  );
}

export default function TournamentMatchCard({ match, hasInternalScorecard = false }) {
  const isUpcoming = match.category === 'upcoming';
  const isLive = match.category === 'live';
  const isPast = match.category === 'past';

  const teamAWon = isPast && match.winningTeamId && Number(match.teamA.id) === match.winningTeamId;
  const teamBWon = isPast && match.winningTeamId && Number(match.teamB.id) === match.winningTeamId;

  const teamAScoreDisplay = match.teamA.score || (isUpcoming ? '--' : 'Yet to bat');
  const teamBScoreDisplay = match.teamB.score || (isUpcoming ? '--' : 'Yet to bat');

  return (
    <div
      className={`relative rounded-2xl bg-[#0d1424] border p-5 sm:p-7 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group overflow-hidden shine-sweep animate-fade-in-up ${
        isLive
          ? 'border-red-500/50 hover:border-red-400 shadow-red-950/20 hover:shadow-red-500/15'
          : 'border-slate-800 hover:border-orange-500/40 hover:shadow-orange-500/10'
      }`}
    >
      {/* Top Accent Stripe */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          isLive
            ? 'bg-gradient-to-r from-red-500 via-orange-500 to-emerald-400'
            : isUpcoming
            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
            : match.winningTeam
            ? 'bg-emerald-500'
            : 'bg-slate-600'
        }`}
      />

      {/* Match Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider ${
              isLive
                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                : isUpcoming
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {(isLive || isUpcoming) && (
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isLive ? 'bg-red-400' : 'bg-amber-400'
                  }`}
                ></span>
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isLive ? 'bg-red-500' : 'bg-amber-500'
                  }`}
                ></span>
              </span>
            )}
            {isLive ? 'LIVE NOW' : match.status}
          </span>

          {match.tournamentRound && (
            <span className="text-xs text-slate-300 font-bold">{match.tournamentRound}</span>
          )}

          {match.isFCCMatch && (
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-orange-500/15 text-orange-400 border border-orange-500/30">
              FCC Match
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-orange-400" />
            {match.date}
          </span>
          <span className="font-mono text-slate-400">
            {match.matchType} • {match.overs} Ov • {match.ballType}
          </span>
        </div>
      </div>

      {/* Teams & Scores Layout */}
      <div className="py-6 flex items-center justify-between gap-3 sm:gap-4">
        {/* Team A */}
        <div className="flex-1 min-w-0 flex items-center gap-3 sm:gap-3.5">
          <TeamCrest
            logo={match.teamA.logo}
            name={match.teamA.name}
            isFCC={Number(match.teamA.id) === 4978895}
            isWinner={teamAWon}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4
                className={`font-display text-base sm:text-lg font-bold uppercase tracking-wide truncate transition-colors ${
                  teamAWon
                    ? 'text-emerald-400'
                    : Number(match.teamA.id) === 4978895
                    ? 'text-orange-400'
                    : 'text-white group-hover:text-orange-400'
                }`}
                title={match.teamA.name}
              >
                {match.teamA.name}
              </h4>
              {teamAWon && <Trophy className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <span
                className={`font-mono text-lg sm:text-2xl font-black ${
                  teamAWon
                    ? 'text-emerald-400'
                    : isLive
                    ? 'text-orange-400'
                    : isUpcoming
                    ? 'text-slate-500'
                    : 'text-slate-200'
                }`}
              >
                {teamAScoreDisplay}
              </span>
              {!isUpcoming && match.teamA.overs && (
                <span className="text-xs font-mono text-slate-400">
                  ({match.teamA.overs} Ov)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* VS / Divider */}
        <div className="flex-shrink-0 px-2 flex items-center justify-center">
          <span
            className={`w-8 h-8 rounded-full text-xs font-display font-bold flex items-center justify-center border transition-transform duration-300 group-hover:rotate-12 ${
              isLive
                ? 'bg-red-500/15 text-red-400 border-red-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700 group-hover:border-orange-500/40'
            }`}
          >
            VS
          </span>
        </div>

        {/* Team B */}
        <div className="flex-1 min-w-0 flex items-center justify-end gap-3 sm:gap-3.5 text-right">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-end gap-1.5">
              {teamBWon && <Trophy className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
              <h4
                className={`font-display text-base sm:text-lg font-bold uppercase tracking-wide truncate transition-colors ${
                  teamBWon
                    ? 'text-emerald-400'
                    : Number(match.teamB.id) === 4978895
                    ? 'text-orange-400'
                    : 'text-white group-hover:text-slate-200'
                }`}
                title={match.teamB.name}
              >
                {match.teamB.name}
              </h4>
            </div>

            <div className="flex flex-wrap items-baseline justify-end gap-2">
              {!isUpcoming && match.teamB.overs && match.teamB.score && !match.teamB.score.toLowerCase().includes('yet') && (
                <span className="text-xs font-mono text-slate-400">
                  ({match.teamB.overs} Ov)
                </span>
              )}
              <span
                className={`font-mono text-lg sm:text-2xl font-black ${
                  teamBWon
                    ? 'text-emerald-400'
                    : isLive
                    ? 'text-orange-400'
                    : isUpcoming
                    ? 'text-slate-500'
                    : 'text-slate-200'
                }`}
              >
                {teamBScoreDisplay}
              </span>
            </div>
          </div>

          <TeamCrest
            logo={match.teamB.logo}
            name={match.teamB.name}
            isFCC={Number(match.teamB.id) === 4978895}
            isWinner={teamBWon}
          />
        </div>
      </div>

      {/* Live Status / Target Banner */}
      {isLive && (match.result || match.toss || match.target) && (
        <div className="my-2 p-3.5 rounded-xl bg-red-950/20 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-red-300 font-semibold">
            <Radio className="w-4 h-4 text-red-400 animate-pulse flex-shrink-0" />
            <span>{match.result || match.toss || 'Match in progress'}</span>
          </div>
          {(match.target || match.requiredRunRate) && (
            <div className="flex items-center gap-3 font-mono text-amber-300 font-bold">
              {match.target && (
                <span className="flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" />
                  Target: {match.target}
                </span>
              )}
              {match.requiredRunRate && <span>RRR: {match.requiredRunRate}</span>}
            </div>
          )}
        </div>
      )}

      {/* Upcoming Countdown */}
      {isUpcoming && match.dateTimeRaw && (
        <div className="my-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Timer className="w-4 h-4 text-orange-400" />
            <span>Time to Toss:</span>
          </div>
          <CountdownTimer targetDate={match.dateTimeRaw} compact={true} />
        </div>
      )}

      {/* Footer Details & Actions */}
      <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 w-full sm:w-auto">
          <span className="flex items-center gap-1 text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
            {match.venue}, {match.city}
          </span>

          {isUpcoming && (
            <span className="text-orange-400 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {match.time}
            </span>
          )}

          {isPast && (match.result || match.winningTeam) && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wide bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              {match.result || `Winner: ${match.winningTeam}`}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          {hasInternalScorecard && isPast && (
            <Link
              to={`/matches/${match.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-orange-400 bg-orange-500/10 hover:bg-orange-500 hover:text-white border border-orange-500/30 transition-all"
            >
              <span>FCC Scorecard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          {match.cricHeroesUrl && (
            <a
              href={match.cricHeroesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm group/btn ${
                isLive
                  ? 'text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-amber-500 border border-red-400/40'
                  : 'text-white bg-slate-800 hover:bg-orange-500 border border-slate-700 hover:border-orange-400'
              }`}
            >
              <span>{isPast ? 'View Scorecard' : isLive ? 'Live Scorecard' : 'Match Info'}</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
