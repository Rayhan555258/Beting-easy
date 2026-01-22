
export type SportCategory = 'FOOTBALL' | 'CRICKET' | 'BASKETBALL' | 'TENNIS';

export interface OverUnderOdds {
  over: number;
  under: number;
}

export interface Odds {
  winA: number;
  draw: number;
  winB: number;
  doubleChance?: {
    oneX: number; // 1X
    oneTwo: number; // 12
    xTwo: number; // X2
  };
  btts?: {
    yes: number;
    no: number;
  };
  overUnder: Record<string, OverUnderOdds>;
}

export interface MatchEvent {
  id: string;
  type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'VAR' | 'WICKET' | 'BOUNDARY' | 'BASKET' | 'ACE';
  minute: number;
  team: 'A' | 'B';
  player: string;
  detail?: string;
}

export interface Match {
  id: string;
  sport: SportCategory;
  teamA: string;
  teamB: string;
  league: string;
  startTime: string;
  rawStartTime: string;
  odds: Odds;
  status: 'LIVE' | 'UPCOMING' | 'FINISHED';
  score?: { a: number; b: number };
  events?: MatchEvent[];
  timeElapsed?: number;
}

export type MarketType = '1X2' | 'DOUBLE_CHANCE' | 'BTTS' | 'OVER_UNDER';

export interface BetSelection {
  matchId: string;
  market: MarketType;
  label: string;
  odds: number;
}

export interface Bet {
  id: string;
  matchId: string;
  teams: string;
  selection: string;
  odds: number;
  amount: number;
  status: 'PENDING' | 'WON' | 'LOST';
  timestamp: Date;
  market: MarketType;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  balance: number;
  usdtBalance: number;
  currency: string;
  profileImage?: string;
  isLoggedIn: boolean;
  password?: string; // For mock local storage auth
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}
