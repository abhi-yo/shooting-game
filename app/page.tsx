'use client'

import React from "react"

import { useEffect, useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'

interface HitPosition {
  x: number
  y: number
}

type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

export default function Home() {
  const [score, setScore] = useState(0)
  const [gameActive, setGameActive] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY')
  const [hits, setHits] = useState(0)
  const [targetPosition, setTargetPosition] = useState<HitPosition>({ x: 0, y: 0 })
  const [timeLeft, setTimeLeft] = useState(30)
  const [respawnSpeed, setRespawnSpeed] = useState(1000)
  const [showHit, setShowHit] = useState(false)
  const [hitPosition, setHitPosition] = useState<HitPosition>({ x: 0, y: 0 })
  const [mousePos, setMousePos] = useState<HitPosition>({ x: 0, y: 0 })
  const [isPunching, setIsPunching] = useState(false)
  const gameAreaRef = useRef<HTMLDivElement>(null)
  const respawnTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const getRandomPosition = () => {
    if (!gameAreaRef.current) return { x: 0, y: 0 }
    const width = gameAreaRef.current.clientWidth
    const height = gameAreaRef.current.clientHeight
    return {
      x: Math.random() * (width - 120),
      y: Math.random() * (height - 160),
    }
  }

  const spawnTarget = useCallback(() => {
    const newPosition = getRandomPosition()
    setTargetPosition(newPosition)

    if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current)

    let speedFactor = 2000
    if (difficulty === 'EASY') {
      speedFactor = Math.max(800, 2000 - hits * 30)
    } else if (difficulty === 'MEDIUM') {
      speedFactor = Math.max(600, 1500 - hits * 40)
    } else {
      speedFactor = Math.max(300, 800 - hits * 50) 
    }
    
    setRespawnSpeed(speedFactor)

    respawnTimeoutRef.current = setTimeout(() => {
      spawnTarget()
    }, speedFactor)
  }, [hits, difficulty])

  useEffect(() => {
    if (!gameActive) return

    spawnTarget()

    return () => {
      if (respawnTimeoutRef.current) clearTimeout(respawnTimeoutRef.current)
    }
  }, [gameActive, spawnTarget])

  useEffect(() => {
    if (!gameActive) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameActive])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gameAreaRef.current) return
    const rect = gameAreaRef.current.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  const startGame = () => {
    setScore(0)
    setHits(0)
    setTimeLeft(30)
    setGameActive(true)
  }

  const handlePunch = () => {
    if (!gameActive) {
      startGame()
      return
    }
    setIsPunching(true)
    setTimeout(() => setIsPunching(false), 150)
  }

  const handleHit = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation()
    if (!gameActive) return

    handlePunch()

    const newScore = score + Math.max(10, 100 - hits * 2)
    setScore(newScore)
    setHits(hits + 1)
    
    setHitPosition({ x: e.clientX, y: e.clientY })
    setShowHit(true)
    setTimeout(() => setShowHit(false), 150)

    spawnTarget()
  }



  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black p-4">
      <div className="mb-8 text-center">
        <h1 className="text-white mb-2 text-2xl" style={{ textShadow: '3px 3px 0 #ff0000, 6px 6px 0 #00ff00' }}>SHOOTING GAME</h1>
        <p className="text-yellow-400 text-xs tracking-widest">ARCADE EDITION</p>
      </div>

      <div className="flex gap-4 mb-8 text-center flex-wrap justify-center">
        <div className="bg-red-600 border-4 border-red-900 p-3 min-w-28 shadow-lg" style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.5)' }}>
          <p className="text-white text-xs mb-1 tracking-wider">SCORE</p>
          <p className="text-white text-2xl font-bold">{score}</p>
        </div>
        <div className="bg-blue-600 border-4 border-blue-900 p-3 min-w-28 shadow-lg" style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.5)' }}>
          <p className="text-white text-xs mb-1 tracking-wider">HITS</p>
          <p className="text-white text-2xl font-bold">{hits}</p>
        </div>
        <div className={`border-4 p-3 min-w-28 shadow-lg ${timeLeft <= 5 ? 'bg-red-600 border-red-900 animate-pulse' : 'bg-green-600 border-green-900'}`} style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.5)' }}>
          <p className="text-white text-xs mb-1 tracking-wider">TIME</p>
          <p className="text-white text-2xl font-bold">{timeLeft}s</p>
        </div>
        {respawnSpeed > 0 && (
          <div className="bg-yellow-400 border-4 border-yellow-700 p-3 min-w-28 shadow-lg" style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.5)' }}>
            <p className="text-black text-xs mb-1 font-bold tracking-wider">SPEED</p>
            <p className="text-black text-2xl font-bold">
              {Math.round(1000 / respawnSpeed * 10) / 10}x
            </p>
          </div>
        )}
      </div>

      <div
        ref={gameAreaRef}
        onClick={handlePunch}
        onMouseMove={handleMouseMove}
        className="relative w-full h-80 sm:h-96 md:h-[500px] lg:h-[600px] border-8 overflow-hidden shadow-2xl bg-cover bg-center"
        style={{
          backgroundImage: 'url(/background.jpg)',
          cursor: isPunching ? 'grabbing' : 'grab',
          borderColor: '#ffff00',
          boxShadow: '0 0 20px rgba(255, 255, 0, 0.5), inset 0 0 20px rgba(255, 0, 0, 0.2)',
        }}
      >
        {gameActive ? (
          <div
            style={{
              left: `${targetPosition.x}px`,
              top: `${targetPosition.y}px`,
            }}
            className="absolute transition-all duration-100 w-20 h-24 sm:w-28 sm:h-36 md:w-32 md:h-40 cursor-pointer active:scale-95"
            onClick={handleHit}
          >
            <img
              src={
                hits < 10 
                  ? "/target.png" 
                  : hits < 25 
                  ? "/target-2.jpg" 
                  : "/target-3.jpg"
              }
              alt="Target"
              className="w-full h-full object-contain filter drop-shadow-lg hover:brightness-110 transition-all"
            />

          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            {timeLeft === 0 ? (
              <div className="text-center text-white drop-shadow-lg">
                <p className="text-3xl font-bold mb-3">GAME OVER!</p>
                <p className="text-xl mb-2">FINAL SCORE: {score}</p>
                <p className="text-lg">TOTAL HITS: {hits}</p>
                {hits > 50 && <p className="text-yellow-400 text-sm mt-3">LEGENDARY!</p>}
              </div>
            ) : (
              <p className="text-2xl text-yellow-400 animate-pulse">CLICK TO START</p>
            )}
          </div>
        )}

        {/* Punching glove cursor */}
        {gameActive && (
          <div
            style={{
              left: `${mousePos.x - 64}px`,
              top: `${mousePos.y - 64}px`,
              transform: isPunching ? 'scale(1.15)' : 'scale(1)',
              transition: 'transform 0.05s ease-out',
            }}
            className="absolute w-40 h-40 pointer-events-none z-50 filter drop-shadow-lg"
          >
            <img
              src="/newglove.png"
              alt="Glove"
              className="w-full h-full object-contain drop-shadow-xl"
            />
          </div>
        )}

        {showHit && (
          <div
            style={{
              left: `${hitPosition.x - 40}px`,
              top: `${hitPosition.y - 40}px`,
            }}
            className="absolute w-20 h-20 pointer-events-none"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full animate-ping">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#fbbf24" strokeWidth="3" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-yellow-400 animate-pulse">POW!</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-4 flex-wrap justify-center">
        {!gameActive ? (
          <div className="flex flex-col gap-4 items-center">
            <div className="flex gap-2">
              {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setDifficulty(mode)}
                  className={`px-4 py-2 text-xs font-bold border-2 transition-all tracking-wider ${
                    difficulty === mode 
                      ? 'bg-yellow-400 text-black border-yellow-600 scale-110 shadow-[0_0_10px_rgba(255,255,0,0.5)]' 
                      : 'bg-gray-800 text-gray-400 border-gray-600 hover:bg-gray-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <button
              onClick={startGame}
              className="px-6 py-3 text-xs font-bold bg-green-500 text-black border-4 border-green-700 hover:bg-green-400 active:translate-y-1 transition-all tracking-wider"
              style={{
                boxShadow: '0 6px 0 rgba(0,0,0,0.6)',
              }}
            >
              START GAME
            </button>
          </div>
        ) : (
          <button
            onClick={() => setGameActive(false)}
            className="px-6 py-3 text-xs font-bold bg-red-600 text-white border-4 border-red-800 hover:bg-red-500 active:translate-y-1 transition-all tracking-wider"
            style={{
              boxShadow: '0 6px 0 rgba(0,0,0,0.6)',
            }}
          >
            END GAME
          </button>
        )}
      </div>

      <div className="mt-8 max-w-sm text-center text-yellow-300 text-xs border-4 border-yellow-500 bg-black p-4 tracking-wide" style={{ boxShadow: '0 0 15px rgba(255, 255, 0, 0.3)' }}>
        <p className="mb-2 font-bold">SPEED INCREASES</p>
        <p className="mb-2 font-bold">WITH EACH HIT!</p>
        <p className="font-bold">GET AS MANY HITS</p>
        <p className="font-bold">IN 30 SECONDS!</p>
      </div>
    </main>
  )
}
