import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { api } from './game/backend.js';
import PlaySurface, {
  enterPlayFullscreen,
  isPlaySurfaceActive,
} from './components/PlaySurface.jsx';
import { rankedSettings } from './game/ranked.js';
import { Keyboard, Volume2, VolumeX, Users, BookOpen } from 'lucide-react';
import TipyButton from './components/TipyButton.jsx';
import Account from './components/Account.jsx';
import AudioSettings from './components/AudioSettings.jsx';
import Companion from './components/Companion.jsx';
import useCompanion from './hooks/useCompanion.js';
import HomePage from './screens/HomePage.jsx';
const StudentNotifications = lazy(
  () => import('./features/notifications/StudentNotifications.jsx'),
);
const GameLibrary = lazy(() => import('./screens/GameLibrary.jsx'));
const KeyboardGuard = lazy(() => import('./features/keyboard-guard/KeyboardGuard.jsx'));
const KeyboardQuest = lazy(() => import('./features/keyboard-quest/KeyboardQuest.jsx'));
const TypingSetup = lazy(() => import('./features/typing/TypingSetup.jsx'));
const TypingGame = lazy(() => import('./features/typing/TypingGame.jsx'));
const ClassroomPage = lazy(() => import('./features/classroom/ClassroomPage.jsx'));
const AssessmentsPage = lazy(() => import('./features/assessments/AssessmentsPage.jsx'));
import Loading from './components/Loading.jsx';
import Reveal from './shared/Reveal.jsx';
import useGameAudio from './hooks/useGameAudio.js';
import { LEVELS, load, save, readSettings, recordKey } from './game/config.js';

/** App shell owns navigation and identity. Each feature owns its own data and UI. */
export default function App() {
  const [screen, setScreen] = useState(() =>
    location.pathname === '/classroom'
      ? 'classroom'
      : location.hash === '#typing'
        ? 'library'
        : location.hash === '#typing/setup'
          ? 'setup'
          : location.hash === '#typing/guard'
            ? 'guard'
            : location.hash === '#typing/quest'
              ? 'quest'
              : location.hash === '#classroom'
                ? 'classroom'
                : location.hash === '#tests'
                  ? 'classroom'
                  : 'home',
  );
  const [settings, setSettings] = useState(readSettings),
    [runSettings, setRunSettings] = useState(settings);
  const [user, setUser] = useState(null),
    [catalog, setCatalog] = useState(null),
    [classes, setClasses] = useState([]);
  const classroomCache = useRef(new Map());
  useEffect(() => classroomCache.current.clear(), [user?.user_id, user?.role]);
  useEffect(() => {
    const clear = ({ detail }) => {
      if (!detail?.classIds) return classroomCache.current.clear();
      for (const key of classroomCache.current.keys())
        if (detail.classIds.some((id) => key.includes(`:${id}:members:`)))
          classroomCache.current.delete(key);
      if (user?.user_id && detail.overview)
        classroomCache.current.set(
          `${user.user_id}:${detail.overview.classroom.class_id}:members:1`,
          { data: detail.overview, time: Date.now(), receivedAt: performance.now() },
        );
    };
    window.addEventListener('tipy-points-changed', clear);
    return () => window.removeEventListener('tipy-points-changed', clear);
  }, [user?.user_id]);
  const [myAvatar, setMyAvatar] = useState(null);
  const [companion, changeCompanion, companionPreview, previewCompanion] = useCompanion(
    user?.user_id,
  );
  const [bootstrapReady, setBootstrapReady] = useState(false);
  const [sessionChecking, setSessionChecking] = useState(false);
  const [notificationSeed, setNotificationSeed] = useState(null),
    [notificationsOpen, setNotificationsOpen] = useState(false),
    [requestedAssessment, setRequestedAssessment] = useState(null);
  const [classroomTab, setClassroomTab] = useState(() =>
      location.hash === '#tests'
        ? 'tests'
        : new URLSearchParams(location.search).get('tab') || 'members',
    ),
    [requestedPost, setRequestedPost] = useState(null);
  useEffect(() => {
    const open = ({ detail }) => {
      setRequestedAssessment({ assessmentId: detail, requestId: crypto.randomUUID() });
      setClassroomTab('tests');
      setScreen('classroom');
    };
    window.addEventListener('tipy-open-assessment', open);
    return () => window.removeEventListener('tipy-open-assessment', open);
  }, []);
  const [audioOpen, setAudioOpen] = useState(false),
    [accountOpen, setAccountOpen] = useState(false),
    [gamePlaying, setGamePlayingState] = useState(false);
  const canClassroom = Boolean(
    user && (['admin', 'teacher'].includes(user.role) || classes.some((c) => !c.archived_at)),
  );
  const [classCheck, setClassCheck] = useState(null);
  const currentUser = useRef(null),
    classFlight = useRef(null);
  currentUser.current = user ? `${user.user_id}:${user.role}` : null;
  const checkClasses = useCallback(async () => {
    const owner = user?.user_id;
    const scope = owner ? `${owner}:${user.role}` : null;
    classroomCache.current.clear();
    if (!['admin', 'teacher'].includes(user?.role)) setClassCheck(null);
    if (!owner) return;
    const pending =
      classFlight.current?.scope === scope ? classFlight.current.promise : api('classes');
    classFlight.current = { scope, promise: pending };
    try {
      const data = await pending;
      if (currentUser.current !== scope) return;
      setClasses(data.classes || []);
      setClassCheck(owner);
    } catch {
      if (currentUser.current === scope) {
        setClasses([]);
        setClassCheck(owner);
      }
    } finally {
      if (classFlight.current?.promise === pending) classFlight.current = null;
    }
  }, [user?.user_id, user?.role]);
  useEffect(() => {
    // Bootstrap already contains the permitted classes; focus and access events revalidate them.
    if (screen === 'classroom' && user) setClassCheck(user.user_id);
  }, [screen, checkClasses]);
  useEffect(() => {
    // Teachers keep their editor mounted when a native file picker returns focus.
    const focused = () => {
      if (isPlaySurfaceActive()) return;
      if (user?.role !== 'admin') checkClasses();
    };
    const visible = () => {
      if (isPlaySurfaceActive()) return;
      if (user?.role === 'admin') return;
      if (!document.hidden) checkClasses();
      else {
        classroomCache.current.clear();
        if (user?.role !== 'teacher') setClassCheck(null);
      }
    };
    window.addEventListener('focus', focused);
    window.addEventListener('tipy-class-access-changed', checkClasses);
    document.addEventListener('visibilitychange', visible);
    return () => {
      window.removeEventListener('focus', focused);
      window.removeEventListener('tipy-class-access-changed', checkClasses);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [checkClasses, user?.role]);
  const navigate = (next) => {
    if (next === 'tests') {
      setClassroomTab('tests');
      next = 'classroom';
    } else if (next === 'classroom') {
      setClassroomTab('members');
      setRequestedAssessment(null);
      setRequestedPost(null);
    }
    setScreen(next);
    history.replaceState(
      null,
      '',
      next === 'classroom'
        ? '/classroom'
        : next === 'home'
          ? '/#home'
          : next === 'library'
            ? '/#typing'
            : next === 'guard'
              ? '/#typing/guard'
              : next === 'quest'
                ? '/#typing/quest'
                : next === 'setup'
                  ? '/#typing/setup'
                  : `/#${next}`,
    );
  };
  const [guardPlaying, setGuardPlaying] = useState(false);
  const setGamePlaying = useCallback((playing, owner) => {
    setGamePlayingState(playing);
    setGuardPlaying(playing && owner === 'guard');
  }, []);
  const { preferences, setPreferences, play } = useGameAudio(
    !guardPlaying &&
      ['game', 'quest', 'guard', 'tests', 'classroom'].includes(screen) &&
      gamePlaying &&
      !audioOpen &&
      !accountOpen &&
      !notificationsOpen,
  );
  useEffect(() => {
    if (user?.role === 'teacher' && !['classroom', 'tests'].includes(screen)) navigate('classroom');
  }, [user?.role]);
  useEffect(() => save('tipy-settings', settings), [settings]);
  const start = (ranked = false) => {
    enterPlayFullscreen();
    const game = catalog?.find((g) => g.game_code === 'falling_letters');
    setRunSettings(
      ranked === true ? rankedSettings() : { ...settings, levels: game?.config?.levels || LEVELS },
    );
    setScreen('game');
  };
  const finish = (state) => {
    const key = recordKey(state.settings);
    if (state.score > load(key, 0)) {
      save(key, state.score);
      return true;
    }
    return false;
  };
  return (
    <>
      {sessionChecking && <Loading label="Đang kiểm tra tài khoản…" />}
      <div style={{ display: sessionChecking ? 'none' : 'contents' }} inert={sessionChecking}>
        <header className="site-header">
          <button
            className="brand"
            onClick={() => navigate(user?.role === 'teacher' ? 'classroom' : 'home')}
            aria-label="Zunimo trang chủ"
          >
            <span className="brand-icon">
              <Keyboard size={23} />
            </span>
            <span>
              Zunimo
              <small>HỌC VUI MỖI NGÀY</small>
            </span>
          </button>
          <div className="header-right">
            <span className="header-message">Học thật vui. Lớn thật hay.</span>
            <button
              className="sound-button audio-trigger"
              aria-label="Cài đặt âm thanh"
              onClick={() => setAudioOpen(true)}
            >
              {preferences.effectsEnabled || preferences.musicEnabled ? (
                <Volume2 size={18} />
              ) : (
                <VolumeX size={18} />
              )}
              <span className="sound-label">Âm thanh</span>
            </button>
          </div>
        </header>
        <nav className="main-nav" aria-label="Điều hướng chính">
          {user?.role !== 'teacher' && (
            <button
              aria-current={screen === 'home' ? 'page' : undefined}
              onClick={() => navigate('home')}
            >
              Trang chủ
            </button>
          )}
          {user?.role !== 'teacher' && (
            <button
              aria-current={
                ['library', 'setup', 'game', 'quest'].includes(screen) ? 'page' : undefined
              }
              onClick={() => navigate('library')}
            >
              Gõ chữ
            </button>
          )}
          {canClassroom && (
            <button
              title="Mở lớp học"
              aria-current={screen === 'classroom' ? 'page' : undefined}
              onClick={() => navigate('classroom')}
            >
              {user?.role === 'teacher' ? 'Lớp của tôi' : 'Lớp học'}
            </button>
          )}
          <button
            aria-current={screen === 'tests' ? 'page' : undefined}
            onClick={() => navigate('tests')}
          >
            Bài kiểm tra
          </button>
          <div className="header-account-group">
            <Account
              onSessionChecking={setSessionChecking}
              onUser={setUser}
              onCatalog={setCatalog}
              onClasses={setClasses}
              onOpen={setAccountOpen}
              onReady={setBootstrapReady}
              onNotifications={setNotificationSeed}
              companionVisible={companion.visible}
              companionSize={companion.size}
              onPreviewCompanion={previewCompanion}
              onSaveCompanion={(size) => changeCompanion({ size })}
              onToggleCompanion={() => changeCompanion({ visible: !companion.visible })}
              onAvatarChanged={(value, userId) => {
                classroomCache.current.clear();
                setMyAvatar({ userId, value });
              }}
            />
          </div>
        </nav>
        <Suspense fallback={<Loading label="Đang mở trang…" />}>
          {screen === 'classroom' ? (
            <div key={user?.user_id || 'guest'}>
              {user && user.role !== 'teacher' && classCheck !== user.user_id ? (
                <Loading label="Đang kiểm tra lớp học…" />
              ) : user ? (
                <ClassroomPage
                  key={`${user.user_id}:${user.role}`}
                  user={user}
                  classes={classes}
                  cache={classroomCache.current}
                  initialTab={classroomTab}
                  requestedAssessment={requestedAssessment}
                  requestedPost={requestedPost}
                  sound={play}
                  blocked={audioOpen || accountOpen || notificationsOpen}
                  onPlayingChange={setGamePlaying}
                  onBack={() => navigate('home')}
                  avatarOverride={myAvatar?.userId === user.user_id ? myAvatar.value : null}
                />
              ) : (
                <main className="classroom-page">
                  <section className="panel">
                    <h1>Lớp học</h1>
                    <p>Bạn cần đăng nhập và được giáo viên thêm vào lớp.</p>
                  </section>
                </main>
              )}
            </div>
          ) : screen === 'home' ? (
            <Reveal key="home">
              {user?.role === 'teacher' ? (
                <main className="classroom-page">
                  <section className="panel">
                    <h1>Góc giáo viên</h1>
                    <p>Chọn lớp để gửi bài, tặng sao và xem kết quả học sinh.</p>
                    <div className="start-row">
                      <TipyButton icon={Users} onClick={() => navigate('classroom')}>
                        Lớp của tôi
                      </TipyButton>
                      <TipyButton
                        icon={BookOpen}
                        emphasis="secondary"
                        onClick={() => navigate('tests')}
                      >
                        Bài kiểm tra
                      </TipyButton>
                    </div>
                  </section>
                </main>
              ) : (
                <HomePage
                  ready={bootstrapReady}
                  onPlay={() => navigate('library')}
                  onClassroom={() => navigate('classroom')}
                  canClassroom={canClassroom}
                />
              )}
            </Reveal>
          ) : screen === 'library' ? (
            <Reveal key="library">
              <GameLibrary catalog={catalog} onChoose={navigate} onHome={() => navigate('home')} />
            </Reveal>
          ) : screen === 'guard' ? (
            <KeyboardGuard
              key={user?.user_id || 'guest'}
              session={user}
              game={catalog?.find((g) => g.game_code === 'keyboard_guard')}
              ready={bootstrapReady}
              onBack={() => navigate('library')}
              onGameSaved={(saved) =>
                setCatalog((old) =>
                  (old || []).map((g) => (g.game_id === saved.game_id ? saved : g)),
                )
              }
              onPlayingChange={setGamePlaying}
              avatarOverride={myAvatar?.userId === user?.user_id ? myAvatar?.value : null}
            />
          ) : screen === 'quest' ? (
            <KeyboardQuest
              key={user?.user_id || 'guest'}
              user={user}
              catalog={catalog}
              sound={play}
              blocked={audioOpen || accountOpen || notificationsOpen}
              onPlayingChange={setGamePlaying}
              avatarOverride={myAvatar && myAvatar.userId === user?.user_id ? myAvatar.value : null}
              onBack={() => navigate('library')}
            />
          ) : screen === 'tests' ? (
            <AssessmentsPage
              key={user?.user_id || 'guest'}
              user={user}
              classes={classes}
              sound={play}
              blocked={audioOpen || accountOpen || notificationsOpen}
              requestedAssessment={requestedAssessment}
              onPlayingChange={setGamePlaying}
            />
          ) : screen === 'setup' ? (
            <Reveal key="setup">
              <TypingSetup
                user={user}
                settings={settings}
                setSettings={setSettings}
                onHome={() => navigate('library')}
                onStart={start}
              />
            </Reveal>
          ) : (
            <PlaySurface>
              <Suspense fallback={<Loading label="Đang mở lượt chơi…" />}>
                <TypingGame
                  settings={runSettings}
                  user={user}
                  onHome={() => navigate('home')}
                  onSetup={() => navigate('setup')}
                  onFinish={finish}
                  sound={play}
                  audioOpen={audioOpen || accountOpen || notificationsOpen}
                  onPlayingChange={setGamePlaying}
                />
              </Suspense>
            </PlaySurface>
          )}
        </Suspense>
        {user?.role === 'student' && (
          <Suspense fallback={null}>
            <StudentNotifications
              key={user.user_id}
              user={user}
              initial={notificationSeed?.userId === user.user_id ? notificationSeed.data : null}
              home={screen === 'home'}
              playing={gamePlaying}
              blocked={audioOpen || accountOpen}
              companionVisible={companion.visible && myAvatar?.userId === user.user_id}
              onOpenChange={setNotificationsOpen}
              onView={(assessmentId, classId) => {
                setRequestedAssessment({ assessmentId, classId, requestId: crypto.randomUUID() });
                navigate('tests');
              }}
              hidden={screen === 'classroom'}
              onPost={(post) => {
                setRequestedPost(post);
                setClassroomTab('messages');
                setScreen('classroom');
              }}
            />
          </Suspense>
        )}
        {user && myAvatar?.userId === user.user_id && companion.visible && (
          <Companion
            key={user.user_id}
            avatar={myAvatar.value}
            preferences={{ ...companion, size: companionPreview ?? companion.size }}
            onPosition={changeCompanion}
          />
        )}
        {audioOpen && (
          <AudioSettings
            preferences={preferences}
            onChange={setPreferences}
            onClose={() => setAudioOpen(false)}
          />
        )}
        <footer>
          {import.meta.env.DEV && (
            <a href="/dev/buttons" className="text-button">
              Thử bộ nút
            </a>
          )}
          <span>
            Zunimo <i>✦</i> Khơi mở tiềm năng từ những điều nhỏ
          </span>
          <span>Được tạo cho những đôi tay ham học hỏi.</span>
        </footer>
      </div>
    </>
  );
}
