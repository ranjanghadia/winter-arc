import React, { useEffect, useMemo, useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import {
  EARN_MONEY_METHODS,
  FREE_SUBSCRIPTIONS,
  GITA_SHLOKAS,
  SCHOLARSHIP_PROGRAMS,
  getTodaysGitaShloka,
} from '../../data/dailyBriefData';
import {
  DailyBriefFeedResponse,
  LiveBriefNewsItem,
  fetchLiveDailyBrief,
} from '../../services/dailyBriefService';
import {
  SpeechVoiceOption,
  getAvailableVoices,
  isSpeechSupported,
  pauseSpeaking,
  pickPreferredHinglishVoice,
  resumeSpeaking,
  speakText,
  stopSpeaking,
} from '../../utils/speechService';
import {
  BookOpen,
  Cpu,
  DollarSign,
  ExternalLink,
  Gift,
  GraduationCap,
  Headphones,
  Pause,
  Play,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';

type BriefTab = 'all' | 'tech' | 'scholarships' | 'offers' | 'earn';

export const DailyBriefPage: React.FC = () => {
  const { index: todayShlokaIdx } = useMemo(() => getTodaysGitaShloka(), []);
  const [shlokaIndex, setShlokaIndex] = useState(todayShlokaIdx);
  const [activeTab, setActiveTab] = useState<BriefTab>('all');

  const [feed, setFeed] = useState<DailyBriefFeedResponse | null>(null);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);

  // Audio player state
  const speechReady = isSpeechSupported();
  const [voices, setVoices] = useState<SpeechVoiceOption[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [activeAudioLabel, setActiveAudioLabel] = useState<string>('');
  const [isPaused, setIsPaused] = useState(false);

  const currentShloka = GITA_SHLOKAS[shlokaIndex];

  const loadFeed = async (force = false) => {
    setIsLoadingFeed(true);
    try {
      const data = await fetchLiveDailyBrief(force);
      setFeed(data);
    } finally {
      setIsLoadingFeed(false);
    }
  };

  useEffect(() => {
    loadFeed(false);

    if (speechReady) {
      const syncVoices = () => {
        const list = getAvailableVoices();
        setVoices(list);
        if (!selectedVoiceURI && list.length > 0) {
          const pref = pickPreferredHinglishVoice();
          if (pref) setSelectedVoiceURI(pref.voiceURI);
        }
      };
      syncVoices();
      window.speechSynthesis.onvoiceschanged = syncVoices;
    }

    return () => {
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSpeak = (id: string, label: string, script: string) => {
    if (!speechReady) return;

    if (activeAudioId === id) {
      if (isPaused) {
        resumeSpeaking();
        setIsPaused(false);
      } else {
        pauseSpeaking();
        setIsPaused(true);
      }
      return;
    }

    setActiveAudioId(id);
    setActiveAudioLabel(label);
    setIsPaused(false);

    speakText(script, {
      rate: speechRate,
      voiceURI: selectedVoiceURI || undefined,
      onEnd: () => {
        setActiveAudioId(null);
        setActiveAudioLabel('');
        setIsPaused(false);
      },
      onError: () => {
        setActiveAudioId(null);
        setActiveAudioLabel('');
        setIsPaused(false);
      },
    });
  };

  const handleStopAudio = () => {
    stopSpeaking();
    setActiveAudioId(null);
    setActiveAudioLabel('');
    setIsPaused(false);
  };

  const handlePlayFullBrief = () => {
    const topNews = (feed?.techNews || []).slice(0, 3);
    const topSch = SCHOLARSHIP_PROGRAMS[0];
    const topOffer = FREE_SUBSCRIPTIONS[0];
    const topEarn = EARN_MONEY_METHODS[0];

    const fullScript = [
      `Namaste Warrior! Aaj ka Winter Arc Daily Brief suniye.`,
      `Sabse pehle Bhagavad Gita, Adhyay ${currentShloka.chapter}, Shloka ${currentShloka.verse}.`,
      currentShloka.hinglishMeaning,
      `Aaj ka action rule: ${currentShloka.dailyAction}`,
      topNews.length > 0
        ? `Ab suniye aaj ki top IT aur Industry Technology news. ${topNews
            .map((n, idx) => `News ${idx + 1}: ${n.title}. ${n.hinglishSummary}`)
            .join(' ')}`
        : '',
      `Scholarship alert: ${topSch.title}. ${topSch.hinglishGuide}`,
      `Free subscription offer: ${topOffer.name}. ${topOffer.hinglishHowToClaim}`,
      `Earn money method of the day: ${topEarn.title}. Potential ${topEarn.potential}. ${topEarn.hinglishPlaybook}`,
      `All the best! Aaj ka din disciplined execution ke saath jeeto.`,
    ]
      .filter(Boolean)
      .join(' ');

    handleSpeak('full-brief', 'Full Daily Brief (Gita + News + Offers + Earn)', fullScript);
  };

  const renderListenButton = (id: string, label: string, text: string) => {
    if (!speechReady) return null;
    const isCurrent = activeAudioId === id;
    return (
      <button
        type="button"
        onClick={() => handleSpeak(id, label, text)}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
          isCurrent
            ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.4)]'
            : 'bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border-cyan-500/30'
        }`}
      >
        {isCurrent && !isPaused ? (
          <>
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </>
        ) : isCurrent && isPaused ? (
          <>
            <Play className="w-3.5 h-3.5" />
            <span>Resume</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5" />
            <span>Listen Audio</span>
          </>
        )}
      </button>
    );
  };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const techNews: LiveBriefNewsItem[] = feed?.techNews || [];
  const liveScholarshipNews: LiveBriefNewsItem[] = feed?.scholarshipNews || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header + Full Audio Player Control Bar */}
      <GlassCard variant="prominent" className="p-5 sm:p-6 border-cyan-500/30 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono-nums uppercase tracking-wider text-cyan-400 font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Daily Intelligence &amp; Gita Wisdom • {todayFormatted}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Daily IT Brief, Scholarships, Free Perks &amp; Earning Radar
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Rozana IT &amp; AI industry news, Bhagavad Gita shloka, scholarships, free subscriptions
              aur paise kamane ke practical playbooks — simple <strong className="text-cyan-300">Hinglish</strong> aur <strong className="text-cyan-300">Audio Mode</strong> mein.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {speechReady && (
              <button
                type="button"
                onClick={handlePlayFullBrief}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.35)] cursor-pointer"
              >
                <Headphones className="w-4 h-4" />
                <span>
                  {activeAudioId === 'full-brief'
                    ? isPaused
                      ? 'Resume Full Brief'
                      : 'Pause Full Brief'
                    : 'Listen Full Daily Brief'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => loadFeed(true)}
              disabled={isLoadingFeed}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoadingFeed ? 'animate-spin' : ''}`} />
              <span>{isLoadingFeed ? 'Refreshing...' : 'Refresh News'}</span>
            </button>
          </div>
        </div>

        {/* Audio Bar Controls */}
        {speechReady && (
          <div className="pt-3 border-t border-cyan-500/15 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>Audio Controls:</span>
              </div>

              {/* Speed pills */}
              <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-lg p-0.5">
                {[0.85, 1.0, 1.2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className={`px-2 py-1 rounded-md font-mono-nums text-[11px] font-bold cursor-pointer ${
                      speechRate === rate
                        ? 'bg-cyan-500/25 text-cyan-300'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {/* Voice selector */}
              {voices.length > 0 && (
                <select
                  aria-label="Audio Voice"
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  className="max-w-[210px] px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-slate-800 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {activeAudioId && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-semibold truncate max-w-[230px]">
                  {isPaused ? 'Paused:' : 'Playing:'} {activeAudioLabel}
                </span>
                <button
                  type="button"
                  onClick={handleStopAudio}
                  className="p-1 rounded-full hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                  title="Stop Audio"
                >
                  <Square className="w-3 h-3 fill-current" />
                </button>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Daily Bhagavad Gita Shloka Spotlight */}
      <GlassCard className="p-5 sm:p-6 border-amber-500/30 bg-gradient-to-br from-[#161224]/90 via-[#0a1326]/95 to-[#081122]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-amber-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-mono-nums uppercase tracking-wider text-amber-300 font-bold">
                Daily Bhagavad Gita Shloka • Chapter {currentShloka.chapter}, Verse {currentShloka.verse}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Aaj Ka Gita Gyan (Hinglish Explanation)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {renderListenButton(
              `gita-${currentShloka.id}`,
              `Gita ${currentShloka.chapter}.${currentShloka.verse}`,
              `Bhagavad Gita, Chapter ${currentShloka.chapter}, Shloka ${currentShloka.verse}. ${currentShloka.transliteration}. Hinglish explanation: ${currentShloka.hinglishMeaning}. Today's action rule: ${currentShloka.dailyAction}`
            )}
            <button
              type="button"
              onClick={() =>
                setShlokaIndex((prev) => (prev - 1 + GITA_SHLOKAS.length) % GITA_SHLOKAS.length)
              }
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              title="Previous Shloka"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShlokaIndex((prev) => (prev + 1) % GITA_SHLOKAS.length)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              title="Next Shloka"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4">
          <div className="lg:col-span-5 p-4 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-2">
            <p className="text-base sm:text-lg font-bold text-amber-200 whitespace-pre-line leading-relaxed">
              {currentShloka.sanskrit}
            </p>
            <p className="text-xs italic text-slate-400">{currentShloka.transliteration}</p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-3">
            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
              <div className="text-[11px] font-mono-nums uppercase text-cyan-300 font-bold">
                Simple Meaning (Easy Hinglish)
              </div>
              <p className="text-sm text-slate-100 leading-relaxed">{currentShloka.hinglishMeaning}</p>
            </div>

            <div className="px-4 py-3 rounded-xl bg-emerald-950/25 border border-emerald-500/25 text-xs sm:text-sm text-emerald-200">
              <strong className="text-emerald-300">Today&apos;s Action:</strong>{' '}
              {currentShloka.dailyAction}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'All Sections', icon: Sparkles },
            { id: 'tech', label: `IT & Industry Tech (${techNews.length})`, icon: Cpu },
            { id: 'scholarships', label: `Scholarships (${SCHOLARSHIP_PROGRAMS.length + liveScholarshipNews.length})`, icon: GraduationCap },
            { id: 'offers', label: `Free Subscriptions (${FREE_SUBSCRIPTIONS.length})`, icon: Gift },
            { id: 'earn', label: `Earn Money (${EARN_MONEY_METHODS.length})`, icon: DollarSign },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.2)]'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Daily Live IT & Industry Tech News */}
      {(activeTab === 'all' || activeTab === 'tech') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <span>Daily IT &amp; New Industry Technology (Hinglish Brief)</span>
            </h2>
            {feed && (
              <span className="text-[11px] font-mono-nums text-slate-400">
                Feed: {feed.sourceMode === 'vercel-api' ? 'Live Google News + Tech' : 'Live Tech Feeds'}
              </span>
            )}
          </div>

          {isLoadingFeed && techNews.length === 0 ? (
            <GlassCard className="p-6 text-center text-sm text-slate-400">
              Loading live IT &amp; industry technology news...
            </GlassCard>
          ) : techNews.length === 0 ? (
            <GlassCard className="p-6 text-center text-sm text-slate-400">
              Could not reach live news feeds right now. Click &quot;Refresh News&quot; when online.
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {techNews.slice(0, activeTab === 'all' ? 6 : 14).map((item) => (
                <GlassCard key={item.id} className="p-4 sm:p-5 border-slate-800/90 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-bold">
                        {item.sourceLabel}
                      </span>
                      {renderListenButton(
                        item.id,
                        item.title.slice(0, 32),
                        `${item.title}. ${item.hinglishSummary}`
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2">{item.snippet}</p>

                    <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/20 text-xs text-cyan-100 leading-relaxed space-y-1">
                      <div className="text-[10px] font-mono-nums uppercase text-cyan-400 font-bold">
                        Easy Explanation
                      </div>
                      <p>{item.hinglishSummary}</p>
                    </div>
                  </div>

                  <div className="pt-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-cyan-200"
                    >
                      <span>Read Full Article</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 2. Scholarships & Student Grants */}
      {(activeTab === 'all' || activeTab === 'scholarships') && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-400" />
            <span>Scholarships, Fellowships &amp; Student Grants</span>
          </h2>

          {liveScholarshipNews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveScholarshipNews.map((item) => (
                <GlassCard key={item.id} className="p-4 border-emerald-500/25 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                      Live Scholarship Update
                    </span>
                    {renderListenButton(item.id, item.title.slice(0, 32), `${item.title}. ${item.hinglishSummary}`)}
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-emerald-100/90">{item.hinglishSummary}</p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-emerald-200"
                  >
                    <span>Open Update</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </GlassCard>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SCHOLARSHIP_PROGRAMS.map((sch) => (
              <GlassCard key={sch.id} className="p-4 sm:p-5 border-emerald-500/20 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                      {sch.tag} • {sch.provider}
                    </span>
                    {renderListenButton(
                      sch.id,
                      sch.title.slice(0, 30),
                      `${sch.title}. Benefit: ${sch.benefit}. Eligibility: ${sch.eligibility}. ${sch.hinglishGuide}`
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white">{sch.title}</h3>

                  <div className="text-xs font-semibold text-emerald-300">
                    Benefit: {sch.benefit}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Eligibility: {sch.eligibility}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                    {sch.hinglishGuide}
                  </div>
                </div>

                <div>
                  <a
                    href={sch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* 3. Free Subscriptions & Student Offers */}
      {(activeTab === 'all' || activeTab === 'offers') && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-purple-400" />
            <span>Free Subscriptions &amp; Student Developer Offers</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FREE_SUBSCRIPTIONS.map((offer) => (
              <GlassCard key={offer.id} className="p-4 sm:p-5 border-purple-500/20 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 font-bold">
                      {offer.category}
                    </span>
                    {renderListenButton(
                      offer.id,
                      offer.name.slice(0, 28),
                      `${offer.name}. Value: ${offer.value}. Claim kaise karein: ${offer.hinglishHowToClaim}`
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{offer.name}</h3>
                  <div className="text-xs font-semibold text-purple-300">{offer.value}</div>

                  <p className="text-xs text-slate-300 leading-relaxed p-3 rounded-xl bg-slate-950/75 border border-slate-800">
                    {offer.hinglishHowToClaim}
                  </p>
                </div>

                <a
                  href={offer.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-purple-200"
                >
                  <span>Claim Free Offer</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* 4. Earn Money Methods */}
      {(activeTab === 'all' || activeTab === 'earn') && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-amber-400" />
            <span>Methods to Earn Money (Real Tech &amp; Student Playbooks)</span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {EARN_MONEY_METHODS.map((method) => (
              <GlassCard key={method.id} className="p-4 sm:p-5 border-amber-500/20 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                        {method.difficulty}
                      </span>
                      <span className="text-[11px] font-mono-nums text-emerald-300 font-bold">
                        {method.potential}
                      </span>
                    </div>
                    {renderListenButton(
                      method.id,
                      method.title.slice(0, 28),
                      `${method.title}. Income potential: ${method.potential}. ${method.hinglishPlaybook} Steps: ${method.steps.join('. ')}`
                    )}
                  </div>

                  <h3 className="text-base font-extrabold text-white">{method.title}</h3>
                  <div className="text-[11px] text-slate-400">
                    Estimated time to first income: <strong className="text-slate-200">{method.timeToFirstIncome}</strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                    {method.hinglishPlaybook}
                  </div>

                  <ul className="space-y-1 text-xs text-slate-300">
                    {method.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-mono-nums font-bold">{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <a
                    href={method.platformUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200"
                  >
                    <span>{method.platformLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default DailyBriefPage;
