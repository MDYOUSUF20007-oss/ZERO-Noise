export { BetaController } from './BetaController';
export { BetaFocusView } from './BetaFocusView';
export { BetaVoidView } from './BetaVoidView';
export { BetaInsightsView } from './BetaInsightsView';
export { BetaEscapeCardModal } from './BetaEscapeCardModal';
export { BetaDock, type BetaNavTab } from './BetaDock';
export { BetaMenuModal } from './BetaMenuModal';
export {
  BETA_MIN_SCROLL_MINUTES,
  BETA_MAX_SCROLL_MINUTES,
  BETA_MAX_MANUAL_MINUTES,
  getBetaUiEnabled,
  setBetaUiEnabled,
  subscribeBetaUiEnabled,
  getBetaQuickMinutes,
  setBetaQuickMinutes,
  getLastCompletedSession,
  getEncouragingComparison,
  formatBetaDurationParts,
  type LastSessionSummary,
} from './betaPrefs';
