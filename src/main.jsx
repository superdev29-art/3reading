import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { ArrowDown, BookOpen, ChevronDown, ChevronLeft, ChevronRight, CirclePause, CirclePlay, Heart, Music2, Sparkles, VolumeX } from 'lucide-react';
import { books } from './books';
import { collection, db } from './firebase';
import { BGM_SOURCE } from './bgm';
import './style.css';
import './book-covers.css';
import './timeline.css';
import './title.css';

const monthLabel = value => {
  const [year, month] = value.split('-');
  return `${year}년 ${Number(month)}월`;
};

const palettes = [
  ['#dce3d8', '#34483e', '#91a58f'], ['#e9dfd2', '#594638', '#c29a70'],
  ['#e6dce2', '#574253', '#b58da8'], ['#d9e0df', '#344c50', '#7fa0a0'],
  ['#e8ddd0', '#604b3d', '#c29776'], ['#dce2e8', '#394a5d', '#8a9eb7'],
  ['#dfdce6', '#443c55', '#9b8eaf'], ['#e6e1d1', '#514a31', '#b4a66e'],
  ['#dce2df', '#374d46', '#7e9c8f'], ['#e8dcd5', '#5a413b', '#bd8c78'],
  ['#e4e0d4', '#4f4b3a', '#aaa078'], ['#e8d9d7', '#5b3f42', '#bb8987'],
  ['#e3dfd2', '#504b3b', '#a89a6c'], ['#dce3e6', '#344951', '#84a4ac'],
  ['#e7dce0', '#563e48', '#b28a99'], ['#dbe0d6', '#3c4b3d', '#8c9e82'],
  ['#d9dce5', '#3d4155', '#8b91ad'], ['#e5dcd3', '#54453a', '#b58e73'],
];

function Cover({ book, compact = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [book.cover]);
  const index = Math.max(0, books.findIndex(item => item.id === book.id));
  const [background, ink, accent] = palettes[index % palettes.length];
  if (compact) {
    return <span className="vote-cover-icon" style={{ '--cover-bg': background, '--cover-ink': ink }}><BookOpen size={17}/></span>;
  }
  if (book.cover && !imageFailed) {
    return <div className="cover image-cover" aria-label={`${monthLabel(book.date)} ${book.title} 표지`}>
      <img src={book.cover} alt={`${book.title} 표지`} loading="lazy" decoding="async" onError={() => setImageFailed(true)}/>
    </div>;
  }
  return (
    <div className="cover design-cover" style={{ '--cover-bg': background, '--cover-ink': ink, '--cover-accent': accent }} aria-label={`${monthLabel(book.date)} ${book.title} ${book.author}`}>
      <span className="cover-topline"><span>{monthLabel(book.date)}</span><span>READING CLUB</span></span>
      <span className="cover-decoration" aria-hidden="true" />
      <span className="cover-copy"><strong>{book.title}</strong><small>{book.author === '영화' ? 'FILM · 영화' : book.author}</small></span>
      <span className="cover-bottom"><i/>{book.author === '영화' ? 'SCREENING NOTE' : 'BOOK CLUB · MEMORY'}</span>
    </div>
  );
}

function App() {
  const [votes, setVotes] = useState([]), [choice, setChoice] = useState(''), [voteState, setVoteState] = useState('loading'), [sendingVote, setSendingVote] = useState(false);
  const [playing, setPlaying] = useState(false), [step, setStep] = useState(0), [speed, setSpeed] = useState(1.5);
  const [musicEnabled, setMusicEnabled] = useState(true), [musicAvailable, setMusicAvailable] = useState(true), [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef(null);

  function startMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().then(() => setMusicPlaying(true)).catch(error => {
      setMusicPlaying(false);
      if (error?.name !== 'NotAllowedError' && error?.name !== 'AbortError') setMusicAvailable(false);
    });
  }
  function toggleMusic() {
    const nextEnabled = !musicEnabled;
    setMusicEnabled(nextEnabled);
    if (nextEnabled && playing && musicAvailable) startMusic();
    if (!nextEnabled) { audioRef.current?.pause(); setMusicPlaying(false); }
  }

  useEffect(() => {
    const audio = new Audio(BGM_SOURCE);
    audio.loop = true;
    audio.volume = 0.28;
    audio.preload = 'none';
    const handleError = () => { setMusicAvailable(false); setMusicPlaying(false); };
    audio.addEventListener('error', handleError);
    audioRef.current = audio;
    return () => { audio.pause(); audio.removeEventListener('error', handleError); audioRef.current = null; };
  }, []);
  useEffect(() => {
    if (!db) { setVoteState('error'); return; }
    return onSnapshot(collection(db, 'readingVotes'), snap => { setVotes(snap.docs.map(d => d.data())); setVoteState('ready'); }, err => { console.error(err); setVoteState('error'); });
  }, []);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing && musicEnabled && musicAvailable) {
      if (audio.paused) startMusic();
    } else {
      audio.pause();
      setMusicPlaying(false);
    }
  }, [playing, musicEnabled, musicAvailable]);
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden) {
        setPlaying(false);
        audioRef.current?.pause();
        setMusicPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (step >= books.length - 1) { setPlaying(false); return; }
    const timer = setTimeout(() => setStep(current => Math.min(books.length - 1, current + 1)), 2800 / speed);
    return () => clearTimeout(timer);
  }, [playing, speed, step]);

  const counts = useMemo(() => votes.reduce((acc, vote) => { acc[vote.bookId] = (acc[vote.bookId] || 0) + 1; return acc; }, {}), [votes]);
  const ranked = [...books].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  const total = votes.length;

  async function castVote() {
    if (!choice || sendingVote || !db) return;
    setSendingVote(true);
    try { await addDoc(collection(db, 'readingVotes'), { bookId: choice, createdAt: serverTimestamp() }); }
    catch (error) { console.error(error); alert('투표를 저장하지 못했어요. Firestore 설정과 규칙을 확인해 주세요.'); }
    finally { setSendingVote(false); }
  }

  function toggleTimelinePlayback() {
    if (playing) {
      setPlaying(false);
      audioRef.current?.pause();
      setMusicPlaying(false);
      return;
    }
    if (step >= books.length - 1) setStep(0);
    setPlaying(true);
    if (musicEnabled && musicAvailable) startMusic();
  }

  return <>
    <header className="topbar">
      <a className="brand" href="#top"><span className="brand-icon"><BookOpen size={19}/></span>페이지 사이(켠지태 독서회)</a>
      <nav><a href="#books">함께 읽은 책</a><a href="#timeline">시간의 흐름</a><a href="#vote">우리의 투표</a></nav>
      <span className="edition">독서회 기록 · 2025—2026</span>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> OUR READING CLUB · 2025—2026</span><h1>페이지 사이<br/><em className="hero-club-name">(켠지태 독서회)</em></h1><p>함께 읽고, 나누고, 기억한 이야기들.<br/>책장을 넘길 때마다 우리의 시간이 쌓였습니다.</p><a className="text-link" href="#books">우리의 책장 둘러보기 <ArrowDown size={16}/></a></div>
        <div className="hero-art"><div className="art-note note-one">읽고 나눈<br/>우리의 이야기</div><div className="art-stack"><div className="art-book art-book-1"><span>천천히<br/>읽는 마음</span></div><div className="art-book art-book-2"><span>함께라서<br/>더 오래</span></div><div className="art-book art-book-3"><span>페이지 사이<br/>우리의 시간</span></div></div><div className="art-note note-two">✳ 기억하고 싶은<br/>문장과 순간</div><div className="art-sun"/></div>
        <div className="hero-stats"><div><strong>{books.length}</strong><span>함께 읽은 책</span></div><i/><div><strong>22</strong><span>함께한 달</span></div><i/><div><strong>1</strong><span>계속 이어질 이야기</span></div></div>
      </section>

      <section id="books" className="section books-section">
        <div className="section-heading"><div><span className="eyebrow">THE BOOKSHELF</span><h2>함께 읽은 책</h2><p>한 권 한 권에 우리의 대화와 마음이 담겼어요.</p></div><span className="count-pill">18 BOOKS</span></div>
        <div className="book-grid">{books.map(book => <article className="book-card" key={book.id}><Cover book={book}/></article>)}</div>
      </section>

      <section id="timeline" className="timeline-section">
        <div className="section-heading"><div><span className="eyebrow">A LITTLE JOURNEY</span><h2>우리의 시간 여행</h2><p>첫 모임부터 지금까지, 함께 읽은 순간을 따라가 봐요.</p></div><span className="timeline-total">{String(step + 1).padStart(2, '0')} <i>/</i> {books.length}</span></div>
        <div className="timeline-spotlight" key={books[step].id}>
          <div className="spotlight-cover"><Cover book={books[step]}/></div>
          <div className="spotlight-copy"><span className="spotlight-kicker">OUR READING · {String(step + 1).padStart(2, '0')} / {books.length}</span><time>{monthLabel(books[step].date)}</time><h3>{books[step].title}</h3><p>{books[step].author === '영화' ? <span className="film-label">FILM · 영화</span> : books[step].author}</p><span className="spotlight-caption">함께 읽고 나눈 우리의 한 페이지</span></div>
        </div>
        <div className="timeline-player">
          <div className="player-buttons"><button className="step-button" onClick={() => { setPlaying(false); setStep(current => Math.max(0, current - 1)); }} aria-label="이전 책"><ChevronLeft/></button><button className="play-button" onClick={toggleTimelinePlayback} aria-label={playing ? '일시정지' : '재생'}>{playing ? <CirclePause/> : <CirclePlay/>}{playing ? '일시정지' : '재생'}</button><button className="step-button" onClick={() => { setPlaying(false); setStep(current => Math.min(books.length - 1, current + 1)); }} aria-label="다음 책"><ChevronRight/></button><button className={`music-toggle ${musicEnabled ? 'enabled' : ''}`} disabled={!musicAvailable} onClick={toggleMusic} aria-pressed={musicEnabled && musicAvailable} title={!musicAvailable ? 'public 폴더에 bgm.mp3를 추가하면 사용할 수 있어요' : musicEnabled ? '배경음악 끄기' : '배경음악 켜기'}>{musicAvailable && musicEnabled ? <Music2 size={16}/> : <VolumeX size={16}/>}<span>{musicAvailable ? (musicEnabled ? (musicPlaying ? 'BGM 재생 중' : 'BGM 켜짐') : 'BGM 꺼짐') : 'BGM 파일 없음'}</span></button></div>
          <div className="speed-controls" aria-label="재생 속도">{[[1, '1x 느리게'], [1.5, '1.5x 보통'], [2, '2x 빠르게']].map(([value, label]) => <button key={value} className={speed === value ? 'selected' : ''} onClick={() => setSpeed(value)}>{label}</button>)}</div>
        </div>
        <div className="timeline-navigation"><div className="progress-label"><span>진행 상황</span><span>{step + 1} / {books.length}</span></div><input className="timeline-range" type="range" min="0" max={books.length - 1} value={step} style={{ '--range-progress': `${step / (books.length - 1) * 100}` }} aria-label="타임라인 진행 위치" onChange={event => { setPlaying(false); setStep(Number(event.target.value)); }}/><div className="month-chips">{books.map((book, index) => <button key={book.id} className={`month-chip ${index === step ? 'active' : ''} ${index < step ? 'passed' : ''}`} onClick={() => { setPlaying(false); setStep(index); }}><span>{monthLabel(book.date)}</span><small>{book.title}</small></button>)}</div></div>
      </section>

      <section id="vote" className="vote-section">
        <div className="vote-intro"><span className="eyebrow">A BOOK TO REMEMBER</span><h2>가장 재밌었던 책,<br/><em>여러분의 한 표는?</em></h2><p>우리의 시간을 가장 즐겁게 채워준 책을 골라주세요.<br/>투표 결과는 모두에게 실시간으로 보여요.</p><div className="vote-total"><Heart size={17}/><strong>{total}</strong>표가 모였어요</div></div>
        <div className="vote-panel"><div className="vote-panel-head"><div><strong>책을 선택해 주세요</strong><span>원하는 만큼 여러 번 투표할 수 있어요</span></div><span className="live-tag"><i/> LIVE</span></div>
          <div className="vote-options">{ranked.map((book, index) => { const count = counts[book.id] || 0; const percent = total ? Math.round(count / total * 100) : 0; return <label className={`vote-option ${choice === book.id ? 'selected' : ''}`} key={book.id}><input type="radio" name="vote" value={book.id} checked={choice === book.id} onChange={() => setChoice(book.id)}/><span className="rank">{index + 1}</span><Cover book={book} compact/><span className="option-title"><strong>{book.title}</strong><small>{monthLabel(book.date)}</small></span><span className="vote-count">{count}<small>표</small></span><span className="vote-bar"><i style={{ width: `${percent}%` }}/></span></label>; })}</div>
          <button className="submit-vote" disabled={sendingVote || !choice || voteState !== 'ready'} onClick={castVote}>{sendingVote ? '투표를 등록하고 있어요…' : voteState === 'error' ? 'Firestore 연결을 확인해 주세요' : '이 책에 투표하기'} <ChevronDown size={16}/></button><p className="vote-footnote">투표 횟수에 제한이 없어요. 원하는 책에 여러 번 투표할 수 있습니다.</p>
        </div>
      </section>
      <footer><a className="brand" href="#top"><span className="brand-icon"><BookOpen size={17}/></span>페이지 사이(켠지태 독서회)</a><span>책으로 이어진 우리의 시간 · 2025—2026</span><a href="#top">처음으로 ↑</a></footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
