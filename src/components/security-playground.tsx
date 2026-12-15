'use client';

import React, { useState, useMemo } from 'react';
import { Shield, Eye, EyeOff } from 'lucide-react';

// Simple SHA-256 simulation (shows concept, not actual crypto)
function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  // Convert to hex and pad to look like a hash
  const base = Math.abs(hash).toString(16).padStart(8, '0');
  // Generate a longer hash appearance by iterating
  let result = '';
  let seed = hash;
  for (let i = 0; i < 8; i++) {
    seed = ((seed * 1103515245 + 12345) | 0) >>> 0;
    result += seed.toString(16).padStart(8, '0').slice(-8);
  }
  return result.slice(0, 64);
}

function calculateEntropy(password: string): number {
  const charsets: { test: RegExp; size: number }[] = [
    { test: /[a-z]/, size: 26 },
    { test: /[A-Z]/, size: 26 },
    { test: /[0-9]/, size: 10 },
    { test: /[^a-zA-Z0-9]/, size: 32 },
  ];
  const poolSize = charsets.reduce((sum, cs) => sum + (cs.test.test(password) ? cs.size : 0), 0);
  if (poolSize === 0) return 0;
  return Math.floor(password.length * Math.log2(poolSize));
}

function getStrength(entropy: number): { label: string; color: string; percent: number } {
  if (entropy < 28) return { label: 'Very Weak', color: 'bg-red-500', percent: 15 };
  if (entropy < 36) return { label: 'Weak', color: 'bg-orange-500', percent: 30 };
  if (entropy < 60) return { label: 'Moderate', color: 'bg-yellow-500', percent: 50 };
  if (entropy < 80) return { label: 'Strong', color: 'bg-green-500', percent: 75 };
  return { label: 'Very Strong', color: 'bg-emerald-500', percent: 100 };
}

function estimateCrackTime(entropy: number): string {
  // Assume 10 billion guesses/sec (modern GPU)
  const seconds = Math.pow(2, entropy) / 1e10;
  if (seconds < 0.001) return 'Instant';
  if (seconds < 1) return '< 1 second';
  if (seconds < 60) return `${Math.floor(seconds)} seconds`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours`;
  if (seconds < 86400 * 365) return `${Math.floor(seconds / 86400)} days`;
  if (seconds < 86400 * 365 * 1000) return `${Math.floor(seconds / (86400 * 365))} years`;
  if (seconds < 86400 * 365 * 1e6) return `${(seconds / (86400 * 365 * 1000)).toFixed(0)}k years`;
  if (seconds < 86400 * 365 * 1e9) return `${(seconds / (86400 * 365 * 1e6)).toFixed(0)}M years`;
  return `${(seconds / (86400 * 365 * 1e9)).toFixed(0)}B+ years`;
}

type DemoTab = 'hash' | 'password' | 'caesar';

function caesarCipher(text: string, shift: number): string {
  return text.split('').map(ch => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift) % 26 + 26) % 26 + 65);
    if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift) % 26 + 26) % 26 + 97);
    return ch;
  }).join('');
}

export function SecurityPlayground() {
  const [tab, setTab] = useState<DemoTab>('password');
  const [hashInput, setHashInput] = useState('Hello, World!');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [caesarText, setCaesarText] = useState('HELLO WORLD');
  const [caesarShift, setCaesarShift] = useState(3);

  const hash = useMemo(() => simpleHash(hashInput), [hashInput]);
  const caesarOutput = useMemo(() => caesarCipher(caesarText, caesarShift), [caesarText, caesarShift]);
  const entropy = useMemo(() => calculateEntropy(password), [password]);
  const strength = useMemo(() => getStrength(entropy), [entropy]);
  const crackTime = useMemo(() => estimateCrackTime(entropy), [entropy]);

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);

  return (
    <div className="w-full space-y-3">
      {/* Tab switcher */}
      <div className="flex justify-center">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          <button
            onClick={() => setTab('password')}
            className={`px-3 py-1.5 transition-colors ${tab === 'password' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Password Analyzer
          </button>
          <button
            onClick={() => setTab('hash')}
            className={`px-3 py-1.5 transition-colors ${tab === 'hash' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Hash Demo
          </button>
          <button
            onClick={() => setTab('caesar')}
            className={`px-3 py-1.5 transition-colors ${tab === 'caesar' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Caesar Cipher
          </button>
        </div>
      </div>

      {tab === 'password' ? (
        <div className="space-y-3">
          {/* Password input */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Type a password to analyze..."
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-muted/30 border border-border/50 rounded-lg px-3 py-2 pr-10 text-base sm:text-sm font-mono focus:outline-none focus:border-primary/50 transition-colors"
            />
            <button
              onClick={() => setShowPassword(p => !p)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Strength bar */}
          {password.length > 0 && (
            <>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Strength</span>
                  <span className="font-semibold">{strength.label}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
                    style={{ width: `${strength.percent}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-muted/30 rounded-md p-2 text-center">
                  <p className="text-muted-foreground">Entropy</p>
                  <p className="font-mono font-bold text-foreground">{entropy} bits</p>
                </div>
                <div className="bg-muted/30 rounded-md p-2 text-center">
                  <p className="text-muted-foreground">Crack Time (GPU)</p>
                  <p className="font-mono font-bold text-foreground">{crackTime}</p>
                </div>
              </div>

              {/* Charset checks */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className={`flex items-center gap-1.5 ${hasLower ? 'text-green-500' : 'text-muted-foreground/50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${hasLower ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                  Lowercase (a-z)
                </div>
                <div className={`flex items-center gap-1.5 ${hasUpper ? 'text-green-500' : 'text-muted-foreground/50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${hasUpper ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                  Uppercase (A-Z)
                </div>
                <div className={`flex items-center gap-1.5 ${hasDigit ? 'text-green-500' : 'text-muted-foreground/50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${hasDigit ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                  Digits (0-9)
                </div>
                <div className={`flex items-center gap-1.5 ${hasSpecial ? 'text-green-500' : 'text-muted-foreground/50'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${hasSpecial ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                  Special (!@#...)
                </div>
              </div>
            </>
          )}

          {password.length === 0 && (
            <div className="text-center py-6 text-xs text-muted-foreground">
              <Shield className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Enter a password to see entropy analysis, strength, and estimated crack time.
            </div>
          )}
        </div>
      ) : tab === 'hash' ? (
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Type text to hash..."
            value={hashInput}
            onChange={e => setHashInput(e.target.value)}
            className="w-full bg-muted/30 border border-border/50 rounded-lg px-3 py-2 text-base sm:text-sm font-mono focus:outline-none focus:border-primary/50 transition-colors"
          />

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Input:</p>
            <div className="bg-muted/30 rounded-md p-2 font-mono text-xs break-all text-foreground">
              {hashInput || <span className="text-muted-foreground italic">empty</span>}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">SHA-256 Hash (simulated):</p>
            <div className="bg-muted/30 rounded-md p-2 font-mono text-xs break-all text-primary">
              {hash}
            </div>
          </div>

          <div className="bg-muted/20 rounded-md p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Key Properties:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li><strong>Deterministic:</strong> same input always produces same output</li>
              <li><strong>Avalanche Effect:</strong> tiny change completely alters the hash</li>
              <li><strong>One-way:</strong> cannot reverse a hash back to input</li>
              <li><strong>Fixed-length:</strong> output is always 64 hex characters (256 bits)</li>
            </ul>
          </div>
        </div>
      ) : tab === 'caesar' ? (
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Type text to encrypt..."
            value={caesarText}
            onChange={e => setCaesarText(e.target.value)}
            className="w-full bg-muted/30 border border-border/50 rounded-lg px-3 py-2 text-base sm:text-sm font-mono focus:outline-none focus:border-primary/50 transition-colors"
          />

          <div>
            <label className="text-xs text-muted-foreground">Shift: {caesarShift}</label>
            <input
              type="range"
              min={-25}
              max={25}
              value={caesarShift}
              onChange={e => setCaesarShift(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          {/* Alphabet mapping */}
          <div className="overflow-x-auto">
            <div className="flex gap-[2px] text-[9px] font-mono justify-center min-w-fit">
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch, i) => {
                const shifted = String.fromCharCode(((i + caesarShift) % 26 + 26) % 26 + 65);
                return (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-muted-foreground">{ch}</span>
                    <span className="text-[8px] text-muted-foreground/50">↓</span>
                    <span className="text-primary font-bold">{shifted}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Encrypted:</p>
            <div className="bg-muted/30 rounded-md p-2 font-mono text-sm break-all text-primary">
              {caesarOutput || <span className="text-muted-foreground italic">empty</span>}
            </div>
          </div>

          <div className="bg-muted/20 rounded-md p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Caesar Cipher</p>
            <p>One of the oldest encryption methods where each letter is shifted by a fixed number. ROT13 uses shift=13 and is its own inverse.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
