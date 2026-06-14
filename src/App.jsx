import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles, Volume2, VolumeX, Award, Star, Compass, Gamepad2,
  BookOpen, Brush, HelpCircle, Flame, Coins, Play, Pause,
  Trophy, RotateCcw, Trash2, ArrowRight, ChevronRight, ChevronLeft,
  Heart, Send, ThumbsUp, ThumbsDown, FileText, Check
} from 'lucide-react';

// ==================== LOCAL DATA MOCKS ====================

const YOUNG_LEARNER_INFO = {
  title: 'Young Learners',
  range: '6–9 Years',
  color: 'from-purple-400 to-pink-400',
  theme: {
    primary: '#7C3AED',
    hover: 'hover:bg-purple-700',
    text: 'text-purple-600',
    bgText: 'text-purple-700',
    border: 'border-purple-200',
    bg: 'bg-purple-50/40',
    accentBg: 'bg-purple-100/50',
    brandClass: 'bg-purple-brand hover:bg-purple-700 text-white'
  },
  focus: ['Reading', 'Math Basics', 'Science Fun'],
  mascotMsg: "Hey friend! Ready for a Math Race or a magical story adventure today? 🚀"
};

const SIMULATED_STORIES = [
  {
    id: 'story-1',
    title: 'Izzy\'s Space Adventure',
    pages: [
      "Once upon a time, Izzy the Owl built a tiny cardboard rocket ship in his backyard. He painted it sky blue and purple.",
      "With a soft WHOOSH, the rocket started to float! Izzy put on his space helmet and soared high past the fluffy clouds.",
      "He visited the glowing Moon and met a friendly green alien named Zog, who was eating star-shaped cookies.",
      "Zog shared a cookie, and Izzy showed Zog how to solve a fun math puzzle. They laughed and danced together in zero gravity!",
      "When the sun started to rise, Izzy flew back down to earth, landing safely on his cozy tree branch. He couldn't wait for the next space trip!"
    ],
    illustrations: ['🚀', '☁️', '🌙', '👽', '🌳'],
    moral: 'Curiosity can take you to the most magical places!'
  },
  {
    id: 'story-2',
    title: 'The Brave Little Turtle',
    pages: [
      "Timmy was a small turtle who was afraid of swimming in the deep blue ocean. He liked staying on the warm sandy beach.",
      "One sunny morning, his friend Chiku the monkey dropped a golden banana key into a shallow tide pool.",
      "Timmy took a deep breath, dipped his green flippers into the water, and felt a pleasant splash.",
      "He swam downward, wiggling his tail, and grabbed the golden key. He realized the ocean was warm and beautiful, not scary at all!",
      "All the sea creatures cheered for Timmy! From that day on, Timmy loved swimming and exploring the ocean reefs."
    ],
    illustrations: ['🐢', '🐒', '💦', '🔑', '🐠'],
    moral: 'Being brave doesn\'t mean you aren\'t afraid; it means taking a step anyway!'
  }
];

const PRESET_AI_BUBBLY = [
  { text: "Tell me a space story!", icon: "🚀" },
  { text: "Why is the sky blue?", icon: "☀️" },
  { text: "Can you give me a kid's riddle?", icon: "🧩" },
  { text: "How do planes stay in the air?", icon: "✈️" }
];

const DOUBTS_DATABASE = [
  {
    question: "Why is the sky blue?",
    steps: [
      { title: "Sunlight is Rainbow Color", content: "Light from the Sun looks white, but it is actually made of all the rainbow colors mixed together!" },
      { title: "The Air Blanket", content: "Earth is wrapped in an atmosphere filled with gases and particles. When light hits this air blanket, it scatters!" },
      { title: "Blue Light Bounces Most", content: "Blue light travels in smaller, shorter waves, so it gets scattered in all directions much more than other colors, making the sky look blue!" }
    ],
    icon: "☀️"
  },
  {
    question: "How do plants make food?",
    steps: [
      { title: "Drinking Water", content: "Plants absorb water and minerals from the soil using their roots like tiny straws." },
      { title: "Catching Sunbeams", content: "Their green leaves contain chlorophyll, which acts like little solar panels to capture sunlight." },
      { title: "Cooking Photosynthesis", content: "Using sunlight, they mix water and carbon dioxide from the air to cook sugars (their food!) and release fresh oxygen for us to breathe!" }
    ],
    icon: "🌱"
  },
  {
    question: "Why do we sleep?",
    steps: [
      { title: "Recharging the Battery", content: "Just like a phone, your brain and body need to plug in and recharge after a busy day of playing and learning." },
      { title: "Memory Storing", content: "While you sleep, your brain organizes everything you learned today, saving the important stuff in your long-term memory cabinet!" },
      { title: "Growing Strong", content: "Your body releases special growth hormones during deep sleep, healing your muscles and making you grow taller!" }
    ],
    icon: "💤"
  }
];

const QUIZ_QUESTIONS = [
  {
    q: "Which shape has 3 corners?",
    options: ["Circle 🔴", "Square 🟦", "Triangle 🔺", "Star ⭐"],
    correct: 2,
    explanation: "A triangle has 3 sides and 3 corners!"
  },
  {
    q: "What is 7 + 8?",
    options: ["13", "14", "15", "16"],
    correct: 2,
    explanation: "If you count 8 steps forward from 7, you get 15!"
  },
  {
    q: "Which animal is known as the King of the Jungle?",
    options: ["Elephant 🐘", "Lion 🦁", "Monkey 🐒", "Giraffe 🦒"],
    correct: 1,
    explanation: "Lions are majestically called the King of the Jungle!"
  }
];

export default function App() {
  // Global states
  const [coins, setCoins] = useState(60);
  const [stars, setStars] = useState(12);
  const [streak, setStreak] = useState(3);
  const [unlockedBadges, setUnlockedBadges] = useState(['Reading Hero']);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Navigation / views
  const [activeTab, setActiveTab] = useState('home');

  const currentTheme = YOUNG_LEARNER_INFO.theme;

  // Sound Synth Ref
  const synthRef = useRef(window.speechSynthesis);

  // Play audio helper
  const speakText = (text) => {
    if (!soundEnabled || !synthRef.current) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synthRef.current.getVoices();
    const friendlyVoice = voices.find(v => v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('kid') || v.name.toLowerCase().includes('female'));
    if (friendlyVoice) utterance.voice = friendlyVoice;
    utterance.pitch = 1.25;
    utterance.rate = 1.0;
    synthRef.current.speak(utterance);
  };

  const playBeep = (type = 'success') => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'success') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.2);
      } else if (type === 'click') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(350, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.08);
      } else if (type === 'error') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.25);
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.25);
      }
    } catch (e) {
      console.warn("Audio Context error", e);
    }
  };

  const rewardUser = (starsEarned, coinsEarned, badgeEarned = null) => {
    setStars(prev => prev + starsEarned);
    setCoins(prev => prev + coinsEarned);
    if (badgeEarned && !unlockedBadges.includes(badgeEarned)) {
      setUnlockedBadges(prev => [...prev, badgeEarned]);
    }
    confetti({ particleCount: 50, spread: 50, origin: { y: 0.75 } });
    playBeep('success');
  };

  const NAVIGATION_ITEMS = [
    { id: 'home', label: 'Playhouse Home 🏠', icon: Compass, color: 'text-indigo-500 bg-indigo-50/40 border-indigo-100/50' },
    { id: 'buddy', label: 'Mascot Chat 💬', icon: Sparkles, color: 'text-purple-600 bg-purple-50/40 border-purple-100/50' },
    { id: 'games', label: 'Fun Games 🎮', icon: Gamepad2, color: 'text-amber-500 bg-amber-50/40 border-amber-100/50' },
    { id: 'stories', label: 'Story Zone 📚', icon: BookOpen, color: 'text-pink-500 bg-pink-50/40 border-pink-100/50' },
    { id: 'whiteboard', label: 'Drawing Canvas 🎨', icon: Brush, color: 'text-sky-500 bg-sky-50/40 border-sky-100/50' },
    { id: 'solver', label: 'AI Doubt Solver 💡', icon: HelpCircle, color: 'text-emerald-500 bg-emerald-50/40 border-emerald-100/50' }
  ];

  // AI Mascot Chat Specific States
  const [chatMessages, setChatMessages] = useState([
    { sender: 'buddy', text: YOUNG_LEARNER_INFO.mascotMsg, timestamp: new Date() }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isBuddyTyping, setIsBuddyTyping] = useState(false);

  const handleSendMessage = async (customText = null) => {
    const messageText = customText || chatInput;
    if (!messageText.trim()) return;

    const userMsg = { sender: 'user', text: messageText, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    playBeep('click');
    setIsBuddyTyping(true);

    let replyText = "";
    await new Promise(res => setTimeout(res, 1000));
    const txt = messageText.toLowerCase();

    if (txt.includes('story') || txt.includes('tale')) {
      replyText = "Once upon a time in a sky made of candy comets, a little star wanted to paint a rainbow! 🌈 Let's read pages in the Story Zone!";
    } else if (txt.includes('blue') && txt.includes('sky')) {
      replyText = "Sunlight looks white but has all colors. Blue waves are tiny and scatter in the air blanket, making the sky blue! ☀️";
    } else if (txt.includes('riddle')) {
      replyText = "Here is a fun one! 🧩 What has hands but cannot clap? ... A Clock! ⏰";
    } else {
      replyText = `Hoot! That's wonderful. "${messageText}" is so interesting! What games should we play?`;
    }

    setIsBuddyTyping(false);
    setChatMessages(prev => [...prev, { sender: 'buddy', text: replyText, timestamp: new Date() }]);
    speakText(replyText);
  };

  // Math Race Game States
  const [mathGameState, setMathGameState] = useState('idle');
  const [mathQuestion, setMathQuestion] = useState({ q: '2 + 3', a: 5 });
  const [mathInput, setMathInput] = useState('');
  const [mathProgress, setMathProgress] = useState(0);
  const [mathMessage, setMathMessage] = useState('Answer 5 questions to win!');

  const startMathGame = () => {
    setMathGameState('playing');
    setMathProgress(0);
    setMathInput('');
    setMathMessage('Answer 5 questions to win!');
    generateMathQuestion();
    playBeep('click');
  };

  const generateMathQuestion = () => {
    const num1 = Math.floor(Math.random() * 8) + 1;
    const num2 = Math.floor(Math.random() * 7) + 1;
    const operations = ['+', '-'];
    const op = operations[Math.floor(Math.random() * operations.length)];
    if (op === '+') {
      setMathQuestion({ q: `${num1} + ${num2}`, a: num1 + num2 });
    } else {
      const bigger = Math.max(num1, num2);
      const smaller = Math.min(num1, num2);
      setMathQuestion({ q: `${bigger} - ${smaller}`, a: bigger - smaller });
    }
  };

  const checkMathAnswer = (e) => {
    e.preventDefault();
    if (parseInt(mathInput, 10) === mathQuestion.a) {
      const nextProgress = mathProgress + 1;
      setMathProgress(nextProgress);
      playBeep('success');
      setMathInput('');
      
      if (nextProgress >= 5) {
        setMathGameState('won');
        rewardUser(5, 20, 'Math Master');
        setMathMessage('🎉 Winner! You crossed the finish line! 🏆');
      } else {
        setMathMessage(`Correct! ${5 - nextProgress} remaining! 🚗`);
        generateMathQuestion();
      }
    } else {
      playBeep('error');
      setMathMessage('Oops! Try again! 💪');
      setMathInput('');
    }
  };

  // Alphabet Hunt Phonics Game States
  const [phonicsState, setPhonicsState] = useState('idle');
  const [currentLetter, setCurrentLetter] = useState('A');
  const [letterOptions, setLetterOptions] = useState([]);
  const [phonicsScore, setPhonicsScore] = useState(0);
  const [phonicsMsg, setPhonicsMsg] = useState('Tap the letter you hear!');

  const startPhonicsGame = () => {
    setPhonicsState('playing');
    setPhonicsScore(0);
    setPhonicsMsg('Tap the letter you hear!');
    generatePhonicsRound();
    playBeep('click');
  };

  const generatePhonicsRound = () => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const chosen = alphabet[Math.floor(Math.random() * alphabet.length)];
    setCurrentLetter(chosen);
    
    setTimeout(() => {
      speakText(`Tap the letter ${chosen}`);
    }, 400);

    const optionsSet = new Set([chosen]);
    while (optionsSet.size < 4) {
      optionsSet.add(alphabet[Math.floor(Math.random() * alphabet.length)]);
    }
    setLetterOptions(Array.from(optionsSet).sort());
  };

  const handleLetterTap = (letter) => {
    if (letter === currentLetter) {
      const nextScore = phonicsScore + 1;
      setPhonicsScore(nextScore);
      playBeep('success');
      
      if (nextScore >= 5) {
        setPhonicsState('won');
        rewardUser(4, 15, 'Reading Hero');
        setPhonicsMsg('🌟 Excellent! You scored 5/5 and unlocked a Reading Hero Badge!');
      } else {
        setPhonicsMsg('Correct! 🥳 Next letter...');
        generatePhonicsRound();
      }
    } else {
      playBeep('error');
      setPhonicsMsg(`Oops! That was ${letter}. Listen again! 👂`);
    }
  };

  // Montessori Object Match States
  const [montessoriState, setMontessoriState] = useState('idle');
  const [montessoriTarget, setMontessoriTarget] = useState({ name: 'Apple', emoji: '🍎' });
  const [montessoriOptions, setMontessoriOptions] = useState([]);
  const [montessoriScore, setMontessoriScore] = useState(0);
  const [montessoriMsg, setMontessoriMsg] = useState('Tap the matching card!');

  const MONTESSORI_OBJECTS = [
    { name: 'Apple', emoji: '🍎', color: 'bg-slate-50 border-slate-200 text-red-500' },
    { name: 'Banana', emoji: '🍌', color: 'bg-slate-50 border-slate-200 text-amber-500' },
    { name: 'Strawberry', emoji: '🍓', color: 'bg-slate-50 border-slate-200 text-rose-500' },
    { name: 'Orange', emoji: '🍊', color: 'bg-slate-50 border-slate-200 text-orange-500' },
    { name: 'Grapes', emoji: '🍇', color: 'bg-slate-50 border-slate-200 text-purple-500' },
    { name: 'Watermelon', emoji: '🍉', color: 'bg-slate-50 border-slate-200 text-emerald-500' },
    { name: 'Sun', emoji: '☀️', color: 'bg-slate-50 border-slate-200 text-yellow-500' },
    { name: 'Moon', emoji: '🌙', color: 'bg-slate-50 border-slate-200 text-slate-500' },
    { name: 'Flower', emoji: '🌸', color: 'bg-slate-50 border-slate-200 text-pink-500' },
    { name: 'Car', emoji: '🚗', color: 'bg-slate-50 border-slate-200 text-blue-500' }
  ];

  const startMontessoriGame = () => {
    setMontessoriState('playing');
    setMontessoriScore(0);
    setMontessoriMsg('Listen and tap the correct card!');
    generateMontessoriRound();
    playBeep('click');
  };

  const generateMontessoriRound = () => {
    const randomTarget = MONTESSORI_OBJECTS[Math.floor(Math.random() * MONTESSORI_OBJECTS.length)];
    setMontessoriTarget(randomTarget);
    
    setTimeout(() => {
      speakText(`Can you find the ${randomTarget.name}?`);
    }, 400);

    const optionsSet = new Set();
    optionsSet.add(randomTarget);
    while (optionsSet.size < 3) {
      const randomDistractor = MONTESSORI_OBJECTS[Math.floor(Math.random() * MONTESSORI_OBJECTS.length)];
      if (randomDistractor.name !== randomTarget.name) {
        optionsSet.add(randomDistractor);
      }
    }
    setMontessoriOptions(Array.from(optionsSet).sort(() => Math.random() - 0.5));
  };

  const handleMontessoriCardTap = (obj) => {
    if (obj.name === montessoriTarget.name) {
      const nextScore = montessoriScore + 1;
      setMontessoriScore(nextScore);
      playBeep('success');
      
      if (nextScore >= 5) {
        setMontessoriState('won');
        rewardUser(5, 20, 'Reading Hero');
        setMontessoriMsg('🌟 Fantastic! You completed the match!');
      } else {
        setMontessoriMsg(`Correct! That is the ${obj.name}! 🥳`);
        generateMontessoriRound();
      }
    } else {
      playBeep('error');
      setMontessoriMsg(`Oops! That was the ${obj.name}. Find the ${montessoriTarget.name}! 👂`);
    }
  };

  // Memory Challenge Game
  const [memoryState, setMemoryState] = useState('idle');
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  
  const ANIMAL_EMOJIS = ['🦁', '🐯', '🦒', '🐘', '🐒', '🐢', '🐼', '🦊'];

  const startMemoryGame = () => {
    const list = [...ANIMAL_EMOJIS, ...ANIMAL_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji, isFlipped: false }));
    setCards(list);
    setFlippedIndices([]);
    setMatchedPairs([]);
    setMemoryState('playing');
    playBeep('click');
  };

  const handleCardClick = (idx) => {
    if (flippedIndices.length === 2 || matchedPairs.includes(idx) || flippedIndices.includes(idx)) return;
    playBeep('click');

    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      if (cards[firstIdx].emoji === cards[secondIdx].emoji) {
        setMatchedPairs(prev => [...prev, firstIdx, secondIdx]);
        setFlippedIndices([]);
        playBeep('success');
        
        if (matchedPairs.length + 2 === cards.length) {
          setTimeout(() => {
            setMemoryState('won');
            rewardUser(6, 25, 'Science Explorer');
          }, 600);
        }
      } else {
        setTimeout(() => {
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  // Story states
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [isStoryReading, setIsStoryReading] = useState(false);

  const currentStory = SIMULATED_STORIES[activeStoryIdx] || SIMULATED_STORIES[0];

  const handleStoryNext = () => {
    if (activePageIdx < currentStory.pages.length - 1) {
      setActivePageIdx(prev => prev + 1);
      playBeep('click');
    } else {
      rewardUser(3, 10);
      setActivePageIdx(0);
      alert("🎉 Story completed! 3 Stars & 10 Coins earned!");
    }
  };

  const handleStoryPrev = () => {
    if (activePageIdx > 0) {
      setActivePageIdx(prev => prev - 1);
      playBeep('click');
    }
  };

  const speakStoryPage = () => {
    if (isStoryReading) {
      synthRef.current.cancel();
      setIsStoryReading(false);
    } else {
      setIsStoryReading(true);
      const textToSpeak = currentStory.pages[activePageIdx];
      speakText(textToSpeak);
      if (synthRef.current) {
        const checkSpeechEnded = setInterval(() => {
          if (!synthRef.current.speaking) {
            setIsStoryReading(false);
            clearInterval(checkSpeechEnded);
          }
        }, 500);
      }
    }
  };

  // Whiteboard Canvas Specifics
  const canvasRef = useRef(null);
  const [color, setColor] = useState('#7C3AED');
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState('brush');
  const [activeStamp, setActiveStamp] = useState('🦉');
  const [isDrawing, setIsDrawing] = useState(false);

  const stampsList = ['🦉', '🚀', '⭐', '❤️', '🦖', '🌈', '🎨', '👑'];

  useEffect(() => {
    if (activeTab === 'whiteboard' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [activeTab]);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;

    const ctx = canvas.getContext('2d');
    if (tool === 'stamp') {
      ctx.font = '40px Fredoka';
      ctx.fillText(activeStamp, x - 20, y + 15);
      playBeep('success');
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
      setIsDrawing(true);
    }
  };

  const draw = (e) => {
    if (!isDrawing || tool === 'stamp') return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    playBeep('error');
  };

  // AI Doubt Solver States
  const [selectedDoubtIdx, setSelectedDoubtIdx] = useState(null);
  const [doubtQuery, setDoubtQuery] = useState('');
  const [isSolvingDoubt, setIsSolvingDoubt] = useState(false);
  const [customDoubtSteps, setCustomDoubtSteps] = useState(null);

  const solveCustomDoubt = async () => {
    if (!doubtQuery.trim()) return;
    playBeep('click');
    setIsSolvingDoubt(true);
    setSelectedDoubtIdx(null);

    await new Promise(res => setTimeout(res, 1200));
    setCustomDoubtSteps([
      { title: "Curious Idea!", content: `Wow, "${doubtQuery}" is a brilliant thing to question!` },
      { title: "Look closer", content: "Everything in our world follows logical patterns. We study science to decode these natural rules." },
      { title: "Discovery", content: "Always keep questioning! Write another concept or click a card above to see step-by-step steps." }
    ]);
    setIsSolvingDoubt(false);
  };

  // Chapter Quiz States
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const handleQuizAnswer = (optIdx) => {
    if (quizSubmitted) return;
    setSelectedOption(optIdx);
    playBeep('click');
  };

  const submitQuizAnswer = () => {
    if (selectedOption === null) return;
    setQuizSubmitted(true);
    if (selectedOption === QUIZ_QUESTIONS[quizIdx].correct) {
      setQuizScore(prev => prev + 1);
      playBeep('success');
    } else {
      playBeep('error');
    }
  };

  const nextQuizQuestion = () => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      setQuizIdx(prev => prev + 1);
    } else {
      setQuizComplete(true);
      rewardUser(quizScore * 3, quizScore * 10, 'Quiz Champion');
    }
  };

  const restartQuiz = () => {
    setQuizIdx(0);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizComplete(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-quicksand pb-16 no-select bg-slate-50/50">
      
      {/* TOP DECORATIVE NAVBAR */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200/60 py-3.5 px-6 md:px-10 flex flex-col md:flex-row items-center justify-between gap-4 z-40">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('home'); playBeep('click'); }}>
          <div className={`p-2 rounded-xl shadow-sm flex items-center justify-center text-white bg-purple-brand`}>
            <Sparkles className="w-5 h-5 text-yellow-brand" />
          </div>
          <div className="text-left">
            <h1 className="text-xl font-fredoka tracking-tight text-slate-800 m-0">
              Ishwari Academy Kids
            </h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">
              "Learn, Play, Grow!"
            </p>
          </div>
        </div>

        {/* STATUS BAR */}
        <div className="flex items-center gap-3 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200/50 text-xs font-bold">
          <div className="flex items-center gap-1 text-yellow-600">
            <Star className="w-4 h-4 fill-yellow-brand text-yellow-500" />
            <span>{stars} Stars</span>
          </div>
          <span className="text-slate-200">|</span>
          <div className="flex items-center gap-1 text-amber-600">
            <Coins className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>{coins} Coins</span>
          </div>
          <span className="text-slate-200">|</span>
          <div className="flex items-center gap-1 text-pink-brand">
            <Flame className="w-4 h-4 fill-pink-brand text-pink-500" />
            <span>{streak} Days</span>
          </div>
        </div>

        {/* UTILITIES */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setSoundEnabled(!soundEnabled); playBeep('click'); }}
            className={`p-2 rounded-lg border transition-all ${soundEnabled ? 'bg-purple-50/50 border-purple-200/50 text-purple-brand hover:bg-purple-100/50' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
          >
            {soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* HEADER LABEL */}
      <section className="bg-white border-b border-slate-200/60 py-5 px-6 text-slate-850 shadow-none">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="text-left">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Adventure Level</h2>
            <h3 className="text-base font-fredoka text-slate-700 mt-0.5">Young Learners Playhouse (Ages 6–9)</h3>
          </div>
          <div className="bg-purple-50 text-purple-600 border border-purple-200/50 px-3.5 py-1.5 rounded-lg text-xs font-bold">
            Interactive Version
          </div>
        </div>
      </section>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto w-full px-6 md:px-10 mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="lg:col-span-1 flex flex-col gap-4">
          <div className="minimal-card p-4">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-3 px-1">Playhouse Menu</h4>
            <nav className="flex flex-col gap-1">
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); playBeep('click'); }}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left font-bold text-xs transition-all ${
                      isSelected
                        ? `bg-purple-brand text-white border-transparent`
                        : 'bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg border ${isSelected ? 'bg-white/20 border-white text-white' : item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* BADGES */}
          <div className="minimal-card p-4">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-3 px-1 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500" /> My Badges
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {['Reading Hero', 'Math Master', 'Science Explorer', 'Quiz Champion'].map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge);
                return (
                  <div
                    key={badge}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      isUnlocked
                        ? 'bg-yellow-50 border-yellow-200 text-yellow-700 shadow-none'
                        : 'bg-slate-50 border-slate-100 text-slate-400 opacity-60'
                    }`}
                  >
                    <Award className={`w-3 h-3 ${isUnlocked ? 'text-yellow-500 fill-yellow-500' : 'text-slate-400'}`} />
                    <span>{badge}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* MIDDLE DISPLAY PANEL */}
        <section className="lg:col-span-3 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            
            {/* VIEW: HOME */}
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-6"
              >
                {/* HERO BANNER */}
                <div className="minimal-card overflow-hidden grid grid-cols-1 md:grid-cols-5 items-center">
                  <div className="p-8 md:col-span-3 flex flex-col gap-3.5 text-left">
                    <div className="bg-purple-50 text-purple-600 px-3 py-1 rounded-md text-[10px] font-bold w-fit uppercase tracking-widest">
                      ⭐ Sandbox Playhouse
                    </div>
                    <h2 className="text-2xl md:text-3xl font-fredoka text-slate-800 leading-snug">
                      Where Learning is <span className="text-purple-brand">Fun!</span>
                    </h2>
                    <p className="text-slate-500 font-semibold text-xs leading-relaxed max-w-sm">
                      Solve visual doubt steps, play memory card matches, and listen to beautiful bedtime stories read aloud!
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => { setActiveTab('buddy'); playBeep('click'); }}
                        className="bg-purple-brand hover:bg-purple-700 text-white px-5 py-2 rounded-xl font-bold text-xs"
                      >
                        Talk to Izzy 🦉
                      </button>
                      <button
                        onClick={() => { setActiveTab('games'); playBeep('click'); }}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded-xl font-bold text-xs"
                      >
                        Play Games 🎮
                      </button>
                    </div>
                  </div>
                  <div className="md:col-span-2 relative p-5 flex justify-center">
                    <img
                      src="/hero_banner.png"
                      alt="Happy kids learning"
                      className="max-w-full h-auto rounded-xl border border-slate-100 shadow-sm"
                    />
                  </div>
                </div>

                {/* THE MASCOT SHOWCASE */}
                <div className="minimal-card p-6 flex flex-col md:flex-row items-center gap-6">
                  <motion.div
                    className="relative w-28 h-28 flex-shrink-0 cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    onClick={() => { speakText("I am Izzy the Owl. Let's play!"); playBeep('click'); }}
                  >
                    <div className="absolute inset-0 bg-purple-50 rounded-full"></div>
                    <img
                      src="/izzy_owl.png"
                      alt="Izzy"
                      className="w-full h-full object-contain relative z-10 animate-float-slow"
                    />
                  </motion.div>
                  <div className="text-left flex-grow">
                    <h3 className="text-lg font-fredoka text-slate-800 flex items-center gap-2">
                      Mascot Friend: <span className="text-purple-brand">Izzy the Owl</span>
                    </h3>
                    <p className="text-slate-500 text-xs mt-1 font-semibold leading-relaxed">
                      Ask Izzy questions, read stories, or choose a prompt bubble below to trigger child-friendly text-to-speech explanations:
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3.5">
                      {PRESET_AI_BUBBLY.map((bubble, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setActiveTab('buddy');
                            handleSendMessage(bubble.text);
                          }}
                          className="bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-full font-bold text-[10px] flex items-center gap-1.5 transition-all"
                        >
                          <span>{bubble.icon}</span>
                          <span>{bubble.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* QUIZ WIDGET */}
                <div className="minimal-card p-6 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-base font-fredoka text-slate-800">
                      💡 Daily Mini Quiz
                    </h3>
                    <div className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded">
                      Question {quizIdx + 1} of {QUIZ_QUESTIONS.length}
                    </div>
                  </div>

                  {!quizComplete ? (
                    <div>
                      <h4 className="text-sm font-bold text-slate-700 mb-4">
                        {QUIZ_QUESTIONS[quizIdx].q}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-4">
                        {QUIZ_QUESTIONS[quizIdx].options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleQuizAnswer(i)}
                            className={`p-3 rounded-xl text-left font-bold text-xs border transition-all ${
                              selectedOption === i
                                ? 'bg-purple-50/55 border-purple-300 text-purple-700'
                                : 'bg-slate-50/30 border-slate-200 hover:bg-slate-50 text-slate-600'
                            } ${quizSubmitted ? 'pointer-events-none opacity-85' : ''}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {quizSubmitted && (
                        <div className={`p-3 rounded-xl border mb-4 text-[10px] font-semibold ${
                          selectedOption === QUIZ_QUESTIONS[quizIdx].correct
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}>
                          <strong className="block text-xs font-bold mb-0.5">
                            {selectedOption === QUIZ_QUESTIONS[quizIdx].correct ? 'Correct Answer!' : 'Let\'s Learn!'}
                          </strong>
                          {QUIZ_QUESTIONS[quizIdx].explanation}
                        </div>
                      )}

                      <div className="flex justify-end">
                        {!quizSubmitted ? (
                          <button
                            onClick={submitQuizAnswer}
                            disabled={selectedOption === null}
                            className={`px-5 py-2 rounded-lg font-bold text-xs transition-all bg-purple-brand hover:bg-purple-700 text-white`}
                          >
                            Submit Answer
                          </button>
                        ) : (
                          <button
                            onClick={nextQuizQuestion}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-lg font-bold text-xs flex items-center gap-1"
                          >
                            <span>Next Question</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <Trophy className="w-10 h-10 text-yellow-brand" />
                      <h4 className="text-lg font-fredoka text-slate-800">Quiz Completed! 🌟</h4>
                      <p className="text-slate-500 font-semibold text-xs">
                        Correct: <strong className="text-purple-brand">{quizScore}/{QUIZ_QUESTIONS.length}</strong>
                      </p>
                      <button
                        onClick={restartQuiz}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-4 py-2 rounded-lg font-bold text-xs mt-2"
                      >
                        Play Again
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* VIEW: BUDDY CHAT */}
            {activeTab === 'buddy' && (
              <motion.div
                key="buddy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="minimal-card p-6 flex flex-col min-h-[550px]"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/izzy_owl.png"
                      alt="Izzy"
                      className="w-12 h-12 object-contain animate-float-slow"
                    />
                    <div className="text-left">
                      <h3 className="text-base font-fredoka text-slate-800">Izzy the Owl</h3>
                      <div className="flex items-center gap-1.5 text-emerald-500 font-bold text-[10px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                        <span>Active</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => speakText("Hoot! I'm ready to learn together.")}
                      className="bg-slate-50 hover:bg-slate-100 p-2 rounded-lg border border-slate-200 text-slate-600"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setChatMessages([{ sender: 'buddy', text: YOUNG_LEARNER_INFO.mascotMsg, timestamp: new Date() }])}
                      className="bg-slate-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 text-slate-400 p-2 rounded-lg border border-slate-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-grow overflow-y-auto max-h-[350px] space-y-3 px-3 py-4 bg-slate-50/50 rounded-xl mb-4 border border-slate-200/60 text-left">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.sender === 'buddy' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div className={`max-w-[80%] rounded-xl p-3 shadow-none text-xs font-bold leading-relaxed bg-purple-brand hover:bg-purple-700 text-white rounded-bl-none`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isBuddyTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 border rounded-xl rounded-bl-none p-2.5 text-xs font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4 text-left">
                  {PRESET_AI_BUBBLY.map((bubble, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(bubble.text)}
                      className="bg-slate-55 hover:bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-full font-bold text-[10px] flex items-center gap-1.5 transition-all"
                    >
                      <span>{bubble.icon}</span>
                      <span>{bubble.text}</span>
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask Izzy anything..."
                    className="flex-grow bg-slate-50/50 border border-slate-200 focus:border-purple-brand focus:outline-none rounded-xl px-4 font-bold text-xs shadow-inner"
                  />
                  <button
                    type="submit"
                    className="bg-purple-brand hover:bg-purple-700 text-white p-3 rounded-xl font-bold shadow-none flex items-center justify-center shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            )}

            {/* VIEW: GAMES */}
            {activeTab === 'games' && (
              <motion.div
                key="games"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-6"
              >
                {/* MATH RACE */}
                <div className="minimal-card p-6 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-base font-fredoka text-slate-800">
                      🏎️ Math Race Challenge
                    </h3>
                    <span className="text-[10px] bg-slate-55 text-slate-500 font-extrabold px-2.5 py-0.5 rounded border border-slate-200/60">
                      +20 Coins
                    </span>
                  </div>

                  {mathGameState === 'idle' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <div className="text-4xl">🚗</div>
                      <h4 className="text-sm font-bold text-slate-700">Answer equations to speed your race car!</h4>
                      <button
                        onClick={startMathGame}
                        className="bg-purple-brand hover:bg-purple-700 text-white px-6 py-2 rounded-xl font-bold text-xs mt-2"
                      >
                        Start Racing!
                      </button>
                    </div>
                  )}

                  {mathGameState === 'playing' && (
                    <div>
                      <div className="bg-slate-50 h-10 rounded-xl border border-slate-200/50 mb-6 relative overflow-hidden flex items-center">
                        <div className="absolute right-4 top-0 bottom-0 w-1.5 bg-yellow-brand flex flex-col justify-between py-0.5">
                          {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-1 w-full bg-slate-800"></div>
                          ))}
                        </div>
                        <motion.div
                          className="absolute text-2xl"
                          animate={{ left: `${10 + mathProgress * 16}%` }}
                          transition={{ type: 'spring', stiffness: 80 }}
                        >
                          🚗
                        </motion.div>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-5 border text-center max-w-sm mx-auto mb-4">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Equation</div>
                        <div className="text-3xl font-fredoka text-slate-700 mb-4">{mathQuestion.q} = ?</div>
                        <form onSubmit={checkMathAnswer} className="flex gap-2">
                          <input
                            type="number"
                            value={mathInput}
                            onChange={(e) => setMathInput(e.target.value)}
                            placeholder="Answer"
                            className="bg-white border border-slate-200 focus:outline-none rounded-lg px-3 py-1.5 font-bold text-center text-sm w-full"
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="bg-purple-brand hover:bg-purple-700 text-white px-5 rounded-lg font-bold text-xs"
                          >
                            GO
                          </button>
                        </form>
                      </div>
                      <p className="text-center font-bold text-slate-400 text-[10px]">{mathMessage}</p>
                    </div>
                  )}

                  {mathGameState === 'won' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <Trophy className="w-10 h-10 text-yellow-brand" />
                      <h4 className="text-base font-fredoka text-slate-800">Winner! 🏆</h4>
                      <button
                        onClick={startMathGame}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-5 py-2 rounded-lg font-bold text-xs"
                      >
                        Play Again
                      </button>
                    </div>
                  )}
                </div>

                {/* MONTESSORI MATCH */}
                <div className="minimal-card p-6 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-base font-fredoka text-slate-800">
                      🍎 Montessori Fruit Match
                    </h3>
                    <span className="text-[10px] bg-slate-55 text-slate-500 font-extrabold px-2.5 py-0.5 rounded border border-slate-200/60">
                      +20 Coins
                    </span>
                  </div>

                  {montessoriState === 'idle' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <div className="text-4xl">🍎</div>
                      <h4 className="text-sm font-bold text-slate-700">Tap the fruit card spoken by Izzy!</h4>
                      <button
                        onClick={startMontessoriGame}
                        className="bg-purple-brand hover:bg-purple-700 text-white px-6 py-2 rounded-xl font-bold text-xs mt-2"
                      >
                        Start Learning!
                      </button>
                    </div>
                  )}

                  {montessoriState === 'playing' && (
                    <div className="flex flex-col items-center gap-4">
                      <button
                        onClick={() => speakText(`Can you find the ${montessoriTarget.name}?`)}
                        className="bg-purple-50/50 hover:bg-purple-100/50 text-purple-700 border border-purple-200/60 px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Find: "{montessoriTarget.name}" 🔊</span>
                      </button>

                      <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
                        {montessoriOptions.map((obj) => (
                          <button
                            key={obj.name}
                            onClick={() => handleMontessoriCardTap(obj)}
                            className={`border border-slate-200 hover:border-purple-brand p-4 rounded-2xl text-center flex flex-col items-center justify-center gap-1 transition-all ${obj.color}`}
                          >
                            <span className="text-3xl select-none">{obj.emoji}</span>
                            <span className="text-[9px] font-bold text-slate-500 block mt-0.5">{obj.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden mb-1">
                        <div className="bg-purple-brand h-full" style={{ width: `${montessoriScore * 20}%` }}></div>
                      </div>
                      <p className="text-center font-bold text-slate-400 text-[10px]">{montessoriMsg}</p>
                    </div>
                  )}

                  {montessoriState === 'won' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <Trophy className="w-10 h-10 text-yellow-brand" />
                      <h4 className="text-base font-fredoka text-slate-800">Montessori Master! 🍎</h4>
                      <button
                        onClick={startMontessoriGame}
                        className="bg-slate-55 hover:bg-slate-100 text-slate-600 border border-slate-200 px-5 py-2 rounded-lg font-bold text-xs"
                      >
                        Play Again
                      </button>
                    </div>
                  )}
                </div>

                {/* PHONICS */}
                <div className="minimal-card p-6 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-base font-fredoka text-slate-800">
                      📢 Alphabet Phonics Match
                    </h3>
                    <span className="text-[10px] bg-slate-55 text-slate-500 font-extrabold px-2.5 py-0.5 rounded border border-slate-200/60">
                      +15 Coins
                    </span>
                  </div>

                  {phonicsState === 'idle' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <div className="text-4xl">🔤</div>
                      <h4 className="text-sm font-bold text-slate-700">Listen to the letter and find it!</h4>
                      <button
                        onClick={startPhonicsGame}
                        className="bg-purple-brand hover:bg-purple-700 text-white px-6 py-2 rounded-xl font-bold text-xs mt-2"
                      >
                        Start Listening!
                      </button>
                    </div>
                  )}

                  {phonicsState === 'playing' && (
                    <div className="flex flex-col items-center gap-4">
                      <button
                        onClick={() => speakText(`Tap the letter ${currentLetter}`)}
                        className="bg-purple-50/50 hover:bg-purple-100/50 text-purple-700 border border-purple-200/60 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Repeat Sound 🔊</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
                        {letterOptions.map((letter) => (
                          <button
                            key={letter}
                            onClick={() => handleLetterTap(letter)}
                            className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-purple-brand py-4 rounded-xl text-center text-2xl font-fredoka text-slate-700 shadow-none transition-all"
                          >
                            {letter}
                          </button>
                        ))}
                      </div>

                      <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden mb-1">
                        <div className="bg-purple-brand h-full" style={{ width: `${phonicsScore * 20}%` }}></div>
                      </div>
                      <p className="text-center font-bold text-slate-400 text-[10px]">{phonicsMsg}</p>
                    </div>
                  )}

                  {phonicsState === 'won' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <Trophy className="w-10 h-10 text-yellow-brand" />
                      <h4 className="text-base font-fredoka text-slate-800">Completed! 🌟</h4>
                      <button
                        onClick={startPhonicsGame}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-5 py-2 rounded-lg font-bold text-xs"
                      >
                        Play Again
                      </button>
                    </div>
                  )}
                </div>

                {/* ANIMAL MEMORY MATCH */}
                <div className="minimal-card p-6 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-base font-fredoka text-slate-800">
                      🧠 Animal Memory Match
                    </h3>
                    <span className="text-[10px] bg-slate-55 text-slate-500 font-extrabold px-2.5 py-0.5 rounded border border-slate-200/60">
                      +25 Coins
                    </span>
                  </div>

                  {memoryState === 'idle' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <div className="text-4xl">🦁</div>
                      <h4 className="text-sm font-bold text-slate-700">Flip and pair matching animal emojis!</h4>
                      <button
                        onClick={startMemoryGame}
                        className="bg-purple-brand hover:bg-purple-700 text-white px-6 py-2 rounded-xl font-bold text-xs mt-2"
                      >
                        Start Matching!
                      </button>
                    </div>
                  )}

                  {memoryState === 'playing' && (
                    <div>
                      <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto mb-3">
                        {cards.map((card, idx) => {
                          const isFlipped = flippedIndices.includes(idx) || matchedPairs.includes(idx);
                          return (
                            <button
                              key={card.id}
                              onClick={() => handleCardClick(idx)}
                              className={`aspect-square rounded-xl flex items-center justify-center text-2xl font-fredoka border transition-all ${
                                isFlipped
                                  ? 'bg-white border-purple-brand text-slate-800'
                                  : 'bg-gradient-to-br from-slate-100 to-slate-200 border-slate-300 text-slate-400'
                              }`}
                            >
                              {isFlipped ? card.emoji : '❓'}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-center font-bold text-slate-400 text-[10px]">
                        Pairs: {matchedPairs.length / 2} / 8
                      </p>
                    </div>
                  )}

                  {memoryState === 'won' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <Trophy className="w-10 h-10 text-yellow-brand" />
                      <h4 className="text-base font-fredoka text-slate-800">Matched! 🧠</h4>
                      <button
                        onClick={startMemoryGame}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-5 py-2 rounded-lg font-bold text-xs"
                      >
                        Play Again
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* VIEW: STORIES */}
            {activeTab === 'stories' && (
              <motion.div
                key="stories"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="minimal-card p-6 text-left"
              >
                <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-3">
                  <div>
                    <h3 className="text-base font-fredoka text-slate-800 flex items-center gap-2">
                      📖 Story Reader Zone
                    </h3>
                  </div>
                  <div className="flex gap-1">
                    {SIMULATED_STORIES.map((story, i) => (
                      <button
                        key={story.id}
                        onClick={() => { setActiveStoryIdx(i); setActivePageIdx(0); playBeep('click'); }}
                        className={`px-3 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                          activeStoryIdx === i
                            ? 'bg-purple-brand text-white border-transparent'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        Story {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50/50 border border-slate-200/60 rounded-2xl p-6 md:p-8 flex flex-col items-center justify-between min-h-[300px] relative">
                  <div className="absolute top-4 right-4 text-4xl">
                    {currentStory.illustrations[activePageIdx] || '📖'}
                  </div>

                  <div className="w-full flex-grow flex items-center justify-center py-6">
                    <p className="text-base md:text-lg font-bold leading-relaxed text-slate-600 max-w-md text-center select-text">
                      {currentStory.pages[activePageIdx]}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-3 w-full mt-4 border-t border-slate-200/40 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleStoryPrev}
                        disabled={activePageIdx === 0}
                        className={`p-2 rounded-lg border transition-all ${
                          activePageIdx === 0
                            ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        onClick={speakStoryPage}
                        className={`flex items-center gap-1.5 px-5 py-2 rounded-lg font-bold border transition-all text-xs ${
                          isStoryReading
                            ? 'bg-red-50 border-red-200 text-red-600 animate-pulse'
                            : 'bg-purple-brand text-white border-transparent'
                        }`}
                      >
                        {isStoryReading ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isStoryReading ? 'Pause' : 'Read Aloud'}</span>
                      </button>

                      <button
                        onClick={handleStoryNext}
                        className="bg-white hover:bg-slate-50 border-slate-200 text-slate-600 p-2 rounded-lg border transition-all"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-[10px] text-slate-400 font-bold">
                      Page {activePageIdx + 1} of {currentStory.pages.length}
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50/50 border border-yellow-200/60 rounded-xl p-3 mt-4 text-[10px] font-semibold text-yellow-800 flex items-center gap-2">
                  <Award className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                  <div>
                    <strong>Moral:</strong> {currentStory.moral}
                  </div>
                </div>
              </motion.div>
            )}

            {/* VIEW: WHITEBOARD */}
            {activeTab === 'whiteboard' && (
              <motion.div
                key="whiteboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="minimal-card p-6 text-left"
              >
                <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-3">
                  <div>
                    <h3 className="text-base font-fredoka text-slate-800">
                      🎨 Drawing Canvas
                    </h3>
                  </div>
                  <button
                    onClick={clearCanvas}
                    className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3.5 py-1.5 rounded-lg font-bold text-[10px] flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-1 bg-slate-50/50 border border-slate-200/60 rounded-xl p-3 flex flex-row md:flex-col gap-3 flex-wrap md:flex-nowrap">
                    <div>
                      <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1.5">Tools</h4>
                      <div className="flex md:flex-col gap-1">
                        <button
                          onClick={() => { setTool('brush'); playBeep('click'); }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border ${tool === 'brush' ? 'bg-purple-brand text-white border-transparent' : 'bg-white border-slate-200 text-slate-600'}`}
                        >
                          <Brush className="w-3 h-3" /> Brush
                        </button>
                        <button
                          onClick={() => { setTool('eraser'); playBeep('click'); }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border ${tool === 'eraser' ? 'bg-purple-brand text-white border-transparent' : 'bg-white border-slate-200 text-slate-600'}`}
                        >
                          <Trash2 className="w-3 h-3" /> Eraser
                        </button>
                        <button
                          onClick={() => { setTool('stamp'); playBeep('click'); }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border ${tool === 'stamp' ? 'bg-purple-brand text-white border-transparent' : 'bg-white border-slate-200 text-slate-600'}`}
                        >
                          <span>🦉</span> Stamps
                        </button>
                      </div>
                    </div>

                    {tool === 'stamp' ? (
                      <div>
                        <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1.5">Stamp</h4>
                        <div className="grid grid-cols-4 gap-1">
                          {stampsList.map((st) => (
                            <button
                              key={st}
                              onClick={() => { setActiveStamp(st); playBeep('click'); }}
                              className={`p-1 rounded border text-lg flex items-center justify-center ${activeStamp === st ? 'bg-purple-50 border-purple-brand' : 'bg-white border-slate-100'}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1.5">Color</h4>
                          <div className="grid grid-cols-4 gap-1">
                            {['#7C3AED', '#38BDF8', '#EC4899', '#22C55E', '#FACC15', '#F97316', '#EF4444', '#1E293B'].map((c) => (
                              <button
                                key={c}
                                onClick={() => { setColor(c); playBeep('click'); }}
                                className={`w-5.5 h-5.5 rounded-full border ${color === c ? 'border-slate-800 scale-105' : 'border-transparent'}`}
                                style={{ backgroundColor: c }}
                              ></button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1.5">Size</h4>
                          <div className="flex gap-1">
                            {[4, 8, 12, 20].map((sz) => (
                              <button
                                key={sz}
                                onClick={() => { setBrushSize(sz); playBeep('click'); }}
                                className={`w-6 h-6 rounded border text-[9px] font-bold ${brushSize === sz ? 'bg-purple-50 border-purple-brand text-purple-700' : 'bg-white border-slate-200 text-slate-500'}`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="md:col-span-4 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                    <canvas
                      ref={canvasRef}
                      width={520}
                      height={320}
                      className="w-full h-[320px] cursor-crosshair no-select"
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                    ></canvas>
                  </div>
                </div>
              </motion.div>
            )}

            {/* VIEW: DOUBT SOLVER */}
            {activeTab === 'solver' && (
              <motion.div
                key="solver"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="minimal-card p-6 text-left"
              >
                <div className="border-b border-slate-100 pb-3 mb-4">
                  <h3 className="text-base font-fredoka text-slate-800">
                    💡 AI Doubt Solver
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                  {DOUBTS_DATABASE.map((doubt, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedDoubtIdx(i); setCustomDoubtSteps(null); playBeep('click'); }}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        selectedDoubtIdx === i && customDoubtSteps === null
                          ? 'bg-purple-55 border-transparent text-purple-700 shadow-none'
                          : 'bg-slate-50/30 border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <div className="text-xl mb-1">{doubt.icon}</div>
                      <h4 className="font-bold text-xs leading-snug">{doubt.question}</h4>
                    </button>
                  ))}
                </div>

                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 mb-6">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest mb-1.5">Ask a different question</h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={doubtQuery}
                      onChange={(e) => setDoubtQuery(e.target.value)}
                      placeholder="Ask: 'Why is fire hot?' or 'How do stars shine?'"
                      className="flex-grow bg-white border border-slate-200 focus:outline-none rounded-xl px-4 py-2 font-semibold text-xs shadow-inner"
                    />
                    <button
                      onClick={solveCustomDoubt}
                      className="bg-purple-brand hover:bg-purple-700 text-white px-5 rounded-xl font-bold text-xs shadow-none shrink-0"
                    >
                      {isSolvingDoubt ? 'Solving...' : 'Solve'}
                    </button>
                  </div>
                </div>

                {(selectedDoubtIdx !== null || customDoubtSteps !== null) && (
                  <div className="bg-slate-50/30 border border-slate-200/50 rounded-2xl p-5">
                    <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-1">
                      <span>🦉 Answer Steps:</span>
                    </h4>

                    <div className="space-y-4.5">
                      {(customDoubtSteps || DOUBTS_DATABASE[selectedDoubtIdx].steps).map((step, idx) => (
                        <div key={idx} className="flex gap-3 items-start">
                          <div className={`text-[10px] font-extrabold w-5.5 h-5.5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border bg-purple-100/50 text-purple-700 border-purple-200`}>
                            {idx + 1}
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-800 text-xs">{step.title}</h5>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">{step.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </section>
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white py-8 px-6 text-center text-slate-400 text-[10px] font-bold">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <h4 className="font-fredoka text-slate-700 text-sm">Ishwari Academy Kids</h4>
            <p className="text-slate-400 font-medium mt-0.5">COPPA Compliant • Kid-Safe Content • No Ads</p>
          </div>
          <p className="text-slate-400 font-medium md:text-right">
            © 2026 Ishwari Academy. All rights reserved. <br />
            Built with React, Tailwind CSS, & Framer Motion.
          </p>
        </div>
      </footer>
    </div>
  );
}
