import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MatchRecord,
  SPAIN_MATCHES,
  SavedRecords,
  TeamInfo,
  TournamentState,
  applyMatchResultToStandings,
  createFreshTournament,
  loadSavedRecords,
  saveInfiniteRun,
  saveMatchBest,
  saveTournamentCompletion,
} from './data/tournamentData';
import { soundEngine } from './engine/sound';
import { ChampionView } from './components/ChampionView';
import { LiveMatchView } from './components/LiveMatchView';
import { NationSelectView } from './components/NationSelectView';
import { OptionsModal } from './components/OptionsModal';
import { PixelGearIcon } from './components/PixelSprites';
import { PixelStadiumBackdrop } from './components/PixelStadiumBackdrop';
import { PostMatchView } from './components/PostMatchView';
import { PreMatchView } from './components/PreMatchView';

type AppScreen = 'SELECT_NATION' | 'PRE_MATCH' | 'PLAYING' | 'INFINITE' | 'POST_MATCH' | 'WORLD_CHAMPION';

interface LastMatchOutcome {
  won: boolean;
  record: MatchRecord;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('SELECT_NATION');
  const [tournament, setTournament] = useState<TournamentState>(() => createFreshTournament());
  const [records, setRecords] = useState<SavedRecords>(() => loadSavedRecords());
  const [lastOutcome, setLastOutcome] = useState<LastMatchOutcome | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    // Attempt immediate playback and also unlock cleanly on the first user gesture
    soundEngine.tryUnlockMusic();
    const unlock = () => {
      soundEngine.tryUnlockMusic();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      soundEngine.stopMusic();
    };
  }, []);

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundOn(next);
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    soundEngine.setMusicEnabled(next);
  };

  const handleChangeMusicVolume = (vol: number) => {
    setMusicVolume(vol);
    soundEngine.setMusicVolume(vol);
  };

  const handleStartSpainTournament = () => {
    setTournament(createFreshTournament());
    setLastOutcome(null);
    setIsNewRecord(false);
    setScreen('PRE_MATCH');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartInfinite = () => {
    setScreen('INFINITE');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInfiniteFinish = (score: number, lines: number, level: number) => {
    const { records: nextRec } = saveInfiniteRun(score, lines, level);
    setRecords(nextRec);
  };

  const handleLockedTeamClick = (team: TeamInfo) => {
    showToast(`${team.name.toUpperCase()} UNLOCKS IN BUILD 2! SELECT SPAIN (GROUP H).`);
  };

  const handleKickOff = () => {
    setScreen('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMatchFinish = (won: boolean, record: MatchRecord) => {
    const fixture = SPAIN_MATCHES[tournament.currentMatchIndex];
    const updatedRecords = saveMatchBest(fixture.matchday, record.score);
    setRecords(updatedRecords);

    if (won) {
      let nextStandings = tournament.standings;
      if (fixture.stage === 'group') {
        nextStandings = applyMatchResultToStandings(
          nextStandings,
          'Spain',
          fixture.opponent.name,
          record.espGoals,
          record.oppGoals
        );
        if (fixture.otherMatch) {
          nextStandings = applyMatchResultToStandings(
            nextStandings,
            fixture.otherMatch.home,
            fixture.otherMatch.away,
            fixture.otherMatch.hg,
            fixture.otherMatch.ag
          );
        }
      }

      setTournament((prev) => ({
        ...prev,
        standings: nextStandings,
        matchHistory: [...prev.matchHistory, record],
      }));
    }

    setLastOutcome({ won, record });
    setScreen('POST_MATCH');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueAfterWin = () => {
    const isLastMatch = tournament.currentMatchIndex >= SPAIN_MATCHES.length - 1;
    if (isLastMatch) {
      const totalScore = tournament.matchHistory.reduce((sum, m) => sum + m.score, 0);
      const { records: nextRec, isNewRecord: achievedNewRecord } = saveTournamentCompletion(totalScore);
      setRecords(nextRec);
      setIsNewRecord(achievedNewRecord);
      soundEngine.whistle('fulltime');
      soundEngine.goal();
      setScreen('WORLD_CHAMPION');
    } else {
      setTournament((prev) => ({
        ...prev,
        currentMatchIndex: prev.currentMatchIndex + 1,
      }));
      setScreen('PRE_MATCH');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRematch = () => {
    setScreen('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToHub = () => {
    setScreen('SELECT_NATION');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentFixture = SPAIN_MATCHES[tournament.currentMatchIndex];
  const isLastMatch = tournament.currentMatchIndex >= SPAIN_MATCHES.length - 1;
  const isMainMenu = screen === 'SELECT_NATION';
  const isPlaying = screen === 'PLAYING' || screen === 'INFINITE';

  return (
    <div
      className={
        isPlaying || isMainMenu
          ? 'relative h-[100dvh] flex flex-col overflow-hidden'
          : 'relative min-h-screen flex flex-col'
      }
    >
      {/* Crisp 8-Bit Football Stadium Background */}
      <PixelStadiumBackdrop dimmed={!isMainMenu} />

      {/* Compact 8-Bit Header on Tournament & Infinite Screens */}
      {!isMainMenu && (
        <header className="relative z-30 border-b-[3px] border-[#38bdf8] bg-[#0d152c]/95 shrink-0">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 h-12 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.menuSelect();
                handleGoToHub();
              }}
              className="font-pixel text-[10px] sm:text-xs text-white hover:text-[#facc15] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              TETRIS WORLD CHAMPIONSHIP
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.menuSelect();
                setShowOptionsModal(true);
              }}
              aria-label="Open options"
              title="Options"
              className="w-9 h-9 pixel-btn bg-[#1e293b] text-[#facc15] flex items-center justify-center cursor-pointer shrink-0"
            >
              <PixelGearIcon className="w-5 h-5" />
            </button>
          </div>
        </header>
      )}

      {/* Main Content */}
      {isMainMenu ? (
        <main className="relative z-10 flex-1 min-h-0">
          <NationSelectView
            records={records}
            onStartSpain={handleStartSpainTournament}
            onStartInfinite={handleStartInfinite}
            onLockedTeamClick={handleLockedTeamClick}
            onOpenOptions={() => setShowOptionsModal(true)}
          />
        </main>
      ) : (
        <main
          className={
            isPlaying
              ? 'relative z-10 flex-1 min-h-0 max-w-5xl w-full mx-auto px-2 sm:px-4 py-2 overflow-hidden flex flex-col'
              : 'relative z-10 flex-1 max-w-5xl w-full mx-auto px-3 sm:px-5 pt-4 sm:pt-6'
          }
        >
          {screen === 'PRE_MATCH' && (
            <PreMatchView
              fixture={currentFixture}
              standings={tournament.standings}
              matchHistory={tournament.matchHistory}
              records={records}
              onKickOff={handleKickOff}
              onBackToHub={handleGoToHub}
            />
          )}

          {screen === 'PLAYING' && (
            <LiveMatchView
              key={`match-${currentFixture.matchday}`}
              mode="tournament"
              fixture={currentFixture}
              personalBest={records.bestMatchScores[currentFixture.matchday] ?? 0}
              onMatchFinish={handleMatchFinish}
              onExitToHub={handleGoToHub}
            />
          )}

          {screen === 'INFINITE' && (
            <LiveMatchView
              key="infinite-classic"
              mode="infinite"
              personalBest={records.bestInfiniteScore}
              onInfiniteFinish={handleInfiniteFinish}
              onExitToHub={handleGoToHub}
            />
          )}

          {screen === 'POST_MATCH' && lastOutcome && (
            <PostMatchView
              won={lastOutcome.won}
              fixture={currentFixture}
              result={lastOutcome.record}
              standings={tournament.standings}
              matchHistory={tournament.matchHistory}
              isLastMatch={isLastMatch}
              onContinue={handleContinueAfterWin}
              onRematch={handleRematch}
              onBackToHub={handleGoToHub}
            />
          )}

          {screen === 'WORLD_CHAMPION' && (
            <ChampionView
              matchHistory={tournament.matchHistory}
              standings={tournament.standings}
              isNewRecord={isNewRecord}
              onPlayAgain={handleStartSpainTournament}
              onBackToHub={handleGoToHub}
            />
          )}
        </main>
      )}

      {/* 8-Bit Options & Controls Modal */}
      {showOptionsModal && (
        <OptionsModal
          soundOn={soundOn}
          musicOn={musicOn}
          musicVolume={musicVolume}
          records={records}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onChangeMusicVolume={handleChangeMusicVolume}
          onClose={() => setShowOptionsModal(false)}
        />
      )}

      {/* 8-Bit Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-4 py-2.5 pixel-panel-gold text-xs text-white text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
