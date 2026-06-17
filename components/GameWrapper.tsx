'use client';

import { useState } from 'react';
import StartScreen from './StartScreen';
import GuessGame from './GuessGame';
import { getRandomPlayer } from '../lib/api';

type Difficulty = 'easy' | 'medium' | 'hard';
type Category = 'active' | 'retired';

export default function GameWrapper() {
  const [isStarted, setIsStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isRetired, setIsRetired] = useState(false);
  const [firstPlayer, setFirstPlayer] = useState<any>(null);

  const handleStart = async (name: string, diff: Difficulty, category: Category) => {
    setPlayerName(name);
    setDifficulty(diff);
    setIsRetired(category === 'retired');
    setIsLoading(true);
    
    try {
      const player = await getRandomPlayer(diff, category === 'retired');
      setFirstPlayer(player);
      setIsStarted(true);
    } catch (error) {
      console.error("Error fetching initial player", error);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="w-full flex justify-center items-center flex-col">
      {!isStarted ? (
        <StartScreen onStart={handleStart} isLoading={isLoading} />
      ) : (
        <GuessGame 
          initialPlayer={firstPlayer} 
          playerName={playerName} 
          difficulty={difficulty}
          isRetired={isRetired}
        />
      )}
    </div>
  );
}