import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Separator } from './components/ui/separator';
import closedChest from './assets/treasure_closed.png';
import keyIcon from './assets/key.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';

const API = 'http://localhost:3002';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);

  const [user, setUser] = useState<{ username: string; token: string } | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [newHighScore, setNewHighScore] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
    setNewHighScore(false);
  };

  // Check for saved session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('treasure-token');
    const savedUsername = localStorage.getItem('treasure-username');
    if (savedToken && savedUsername) {
      fetch(`${API}/api/scores/me`, {
        headers: { Authorization: `Bearer ${savedToken}` },
      })
        .then(r => { if (!r.ok) throw new Error(); return r.json(); })
        .then(d => {
          setUser({ username: savedUsername, token: savedToken });
          setHighScore(d.highScore);
          initializeGame();
        })
        .catch(() => {
          localStorage.removeItem('treasure-token');
          localStorage.removeItem('treasure-username');
          setAuthDialogOpen(true);
        })
        .finally(() => setSessionLoading(false));
    } else {
      setAuthDialogOpen(true);
      setSessionLoading(false);
    }
  }, []);

  // Update high score on game end
  useEffect(() => {
    if (!gameEnded || !user) return;
    fetch(`${API}/api/scores/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`,
      },
      body: JSON.stringify({ score }),
    })
      .then(r => r.json())
      .then(d => {
        if (d.updated) {
          setHighScore(d.highScore);
          setNewHighScore(true);
        }
      })
      .catch(() => {});
  }, [gameEnded]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAuth = async () => {
    if (!authUsername.trim() || !authPassword.trim()) {
      setAuthError('Please enter username and password');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`${API}/api/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername.trim(), password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem('treasure-token', data.token);
      localStorage.setItem('treasure-username', data.username);

      setUser({ username: data.username, token: data.token });

      const scoreRes = await fetch(`${API}/api/scores/me`, {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const scoreData = await scoreRes.json();
      setHighScore(scoreData.highScore);

      setAuthDialogOpen(false);
      initializeGame();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setAuthError(msg === 'Failed to fetch' ? 'Cannot connect to server. Please try again.' : (msg || 'Something went wrong'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuest = () => {
    setIsGuest(true);
    setAuthDialogOpen(false);
    initializeGame();
  };

  const handleLogout = () => {
    localStorage.removeItem('treasure-token');
    localStorage.removeItem('treasure-username');
    setUser(null);
    setIsGuest(false);
    setHighScore(0);
    setAuthUsername('');
    setAuthPassword('');
    setAuthError('');
    setBoxes([]);
    setScore(0);
    setGameEnded(false);
    setNewHighScore(false);
    setAuthDialogOpen(true);
  };

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound).play();
          const newScore = box.hasTreasure ? score + 100 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center">
        <div className="text-amber-600 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">

      {/* Auth Dialog */}
      <Dialog open={authDialogOpen} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md" onInteractOutside={e => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">🏴‍☠️ Treasure Hunt</DialogTitle>
            <DialogDescription className="text-center">
              Login or sign up to save your high score
            </DialogDescription>
          </DialogHeader>

          {/* Tab 切換按鈕 */}
          <div className="flex rounded-lg bg-muted p-1 gap-1">
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                authMode === 'login'
                  ? 'bg-background shadow text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
            >
              Login
            </button>
            <button
              type="button"
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                authMode === 'signup'
                  ? 'bg-background shadow text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => { setAuthMode('signup'); setAuthError(''); }}
            >
              Sign Up
            </button>
          </div>

          {/* 表單欄位 */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auth-username">Username</Label>
              <Input
                id="auth-username"
                placeholder={authMode === 'login' ? 'Enter username' : 'Choose a username'}
                value={authUsername}
                onChange={e => setAuthUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAuth()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                placeholder={authMode === 'login' ? 'Enter password' : 'Choose a password'}
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAuth()}
              />
            </div>
            {authError && <p className="text-red-500 text-sm">{authError}</p>}
            <Button
              className="w-full bg-amber-600 hover:bg-amber-700"
              onClick={handleAuth}
              disabled={authLoading}
            >
              {authLoading
                ? (authMode === 'login' ? 'Logging in...' : 'Creating account...')
                : (authMode === 'login' ? 'Login' : 'Sign Up')}
            </Button>
          </div>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <Button variant="outline" onClick={handleGuest} className="w-full">
            Continue as Guest
          </Button>
        </DialogContent>
      </Dialog>

      {/* User info bar */}
      {(user || isGuest) && (
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <span className="text-amber-800 text-sm">
            {user ? `👤 ${user.username}` : '🎭 Guest'}
          </span>
          <Button variant="outline" size="sm" onClick={handleLogout} className="text-xs">
            {isGuest ? 'Login' : 'Logout'}
          </Button>
        </div>
      )}

      <div className="text-center mb-8">
        <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
        <p className="text-amber-800 mb-4">
          Click on the treasure chests to discover what's inside!
        </p>
        <p className="text-amber-700 text-sm">
          💰 Treasure: +$100 | 💀 Skeleton: -$50
        </p>
      </div>

      <div className="mb-8 flex items-center gap-4">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">Current Score: </span>
          <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${score}
          </span>
        </div>

        {user && (
          <div className="text-lg text-center p-4 bg-amber-100/80 backdrop-blur-sm rounded-lg shadow border border-amber-300">
            <span className="text-amber-700">🏆 Best: </span>
            <span className="text-amber-900 font-semibold">${highScore}</span>
          </div>
        )}

        {gameEnded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className={`text-2xl font-bold px-6 py-4 rounded-lg shadow-lg border-2 ${
              score > 0
                ? 'bg-green-100 text-green-700 border-green-400'
                : score < 0
                ? 'bg-red-100 text-red-700 border-red-400'
                : 'bg-gray-100 text-gray-700 border-gray-400'
            }`}
          >
            {score > 0 ? 'Win 🎉' : score < 0 ? 'Loss 💀' : 'Tie 🤝'}
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map((box) => (
          <motion.div
            key={box.id}
            className="flex flex-col items-center"
            style={{ cursor: box.isOpen ? 'default' : `url(${keyIcon}), pointer` }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{
                rotateY: box.isOpen ? 180 : 0,
                scale: box.isOpen ? 1.1 : 1
              }}
              transition={{
                duration: 0.6,
                ease: "easeInOut"
              }}
              className="relative"
            >
              <img
                src={box.isOpen
                  ? (box.hasTreasure ? treasureChest : skeletonChest)
                  : closedChest
                }
                alt={box.isOpen
                  ? (box.hasTreasure ? "Treasure!" : "Skeleton!")
                  : "Treasure Chest"
                }
                className="w-48 h-48 object-contain drop-shadow-lg"
              />

              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure ? (
                    <div className="text-2xl animate-bounce">✨💰✨</div>
                  ) : (
                    <div className="text-2xl animate-pulse">💀👻💀</div>
                  )}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$100' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">
                  Click to open!
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {gameEnded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
            <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
            <p className="text-lg text-amber-800">
              Final Score:{' '}
              <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${score}
              </span>
            </p>
            {newHighScore && (
              <p className="text-amber-700 font-semibold mt-1">🏆 New High Score!</p>
            )}
            <p className="text-sm text-amber-600 mt-2">
              {boxes.some(box => box.isOpen && box.hasTreasure)
                ? 'Treasure found! Well done, treasure hunter! 🎉'
                : 'No treasure found this time! Better luck next time! 💀'}
            </p>
          </div>

          <Button
            onClick={initializeGame}
            className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Play Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}
