
import axios from 'axios';
import { ODDS_API_KEY, ODDS_OFFSET } from '../constants';
import { Match, OverUnderOdds, SportCategory, MatchEvent } from '../types';

const getStableNumber = (id: string, max: number) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % max;
};

const generateMockEvents = (sport: SportCategory, id: string): MatchEvent[] => {
  if (sport !== 'FOOTBALL') return [];
  
  const events: MatchEvent[] = [
    { id: `${id}-e1`, type: 'GOAL', minute: 12, team: 'A', player: 'K. De Bruyne', detail: 'Assist: Haaland' },
    { id: `${id}-e2`, type: 'YELLOW_CARD', minute: 28, team: 'B', player: 'V. van Dijk', detail: 'Tactical Foul' },
    { id: `${id}-e3`, type: 'GOAL', minute: 41, team: 'B', player: 'Mo Salah', detail: 'Penalty' },
    { id: `${id}-e4`, type: 'YELLOW_CARD', minute: 55, team: 'A', player: 'Rodri', detail: 'Dissent' },
    { id: `${id}-e5`, type: 'RED_CARD', minute: 78, team: 'B', player: 'Konate', detail: 'Second Yellow' },
  ];

  // Return a subset based on the ID to make them look different across matches
  const count = getStableNumber(id + 'events', events.length + 1);
  return events.slice(0, count).sort((a, b) => b.minute - a.minute); // Show latest first
};

const generateMockMatches = (sport: SportCategory): Match[] => {
  const sportData: Record<SportCategory, { teams: { a: string, b: string, league: string }[], scoreRange: number }> = {
    FOOTBALL: {
      teams: [
        { a: 'Manchester City', b: 'Liverpool', league: 'Premier League' },
        { a: 'Real Madrid', b: 'FC Barcelona', league: 'La Liga' },
        { a: 'Bayern Munich', b: 'Dortmund', league: 'Bundesliga' },
        { a: 'PSG', b: 'Marseille', league: 'Ligue 1' }
      ],
      scoreRange: 4
    },
    CRICKET: {
      teams: [
        { a: 'India', b: 'Australia', league: 'IPL 2024' },
        { a: 'Bangladesh', b: 'Sri Lanka', league: 'Asia Cup' },
        { a: 'England', b: 'South Africa', league: 'T20 World Cup' }
      ],
      scoreRange: 200
    },
    BASKETBALL: {
      teams: [
        { a: 'LA Lakers', b: 'Golden State', league: 'NBA' },
        { a: 'Chicago Bulls', b: 'Miami Heat', league: 'NBA' }
      ],
      scoreRange: 120
    },
    TENNIS: {
      teams: [
        { a: 'Novak Djokovic', b: 'Carlos Alcaraz', league: 'Wimbledon' },
        { a: 'Rafael Nadal', b: 'Jannik Sinner', league: 'French Open' }
      ],
      scoreRange: 7
    }
  };

  const currentSport = sportData[sport];

  return currentSport.teams.map((t, i) => {
    const id = `${sport.toLowerCase()}-sim-${i}`;
    const winA = 1.40 + (i * 0.2) + ODDS_OFFSET;
    const winB = 2.80 + (i * 0.1) + ODDS_OFFSET;
    const draw = 3.40 + ODDS_OFFSET;
    const status = i < 2 ? 'LIVE' : 'UPCOMING';

    // Generate Over/Under odds for 0.5 to 5.5
    const overUnder: Record<string, OverUnderOdds> = {};
    [0.5, 1.5, 2.5, 3.5, 4.5, 5.5].forEach(val => {
      const baseOver = 1.1 + (val * 0.4);
      const baseUnder = 4.5 - (val * 0.5);
      overUnder[val.toString()] = {
        over: Math.max(1.01, baseOver + ODDS_OFFSET),
        under: Math.max(1.01, baseUnder + ODDS_OFFSET)
      };
    });

    return {
      id,
      sport,
      teamA: t.a,
      teamB: t.b,
      league: t.league,
      startTime: "০৯:০০ PM",
      rawStartTime: new Date().toISOString(),
      status,
      score: status === 'LIVE' ? { a: getStableNumber(id, currentSport.scoreRange), b: getStableNumber(id + 'b', currentSport.scoreRange) } : undefined,
      timeElapsed: status === 'LIVE' ? (sport === 'FOOTBALL' ? 45 : 15) : undefined,
      events: status === 'LIVE' ? generateMockEvents(sport, id) : [],
      odds: {
        winA,
        winB,
        draw: sport === 'FOOTBALL' ? draw : 0,
        doubleChance: sport === 'FOOTBALL' ? {
          oneX: 1.25,
          oneTwo: 1.35,
          xTwo: 1.55
        } : undefined,
        btts: sport === 'FOOTBALL' ? {
          yes: 1.85,
          no: 1.95
        } : undefined,
        overUnder
      }
    };
  });
};

export const fetchLiveOdds = async (sport: SportCategory): Promise<Match[]> => {
  return generateMockMatches(sport);
};
