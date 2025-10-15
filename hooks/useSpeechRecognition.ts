// Fix: Add TypeScript type definitions for the Web Speech API to address errors with `SpeechRecognition` and `webkitSpeechRecognition`.
// These interfaces describe the shape of the API for TypeScript, resolving errors about missing properties on `window`.
interface SpeechRecognitionAlternative {
  readonly transcript: string;
}

interface SpeechRecognitionResult {
  readonly [index: number]: SpeechRecognitionAlternative;
  readonly length: number;
}

interface SpeechRecognitionResultList {
  readonly [index: number]: SpeechRecognitionResult;
  readonly length: number;
}

interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: () => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

import { useState, useEffect, useRef, useCallback } from 'react';

interface SpeechRecognitionOptions {
  onNext: () => void;
  onPrevious: () => void;
  onRepeat: () => void;
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSupported = !!SpeechRecognition;

export function useSpeechRecognition({ onNext, onPrevious, onRepeat }: SpeechRecognitionOptions) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const processResult = useCallback((transcript: string) => {
    const command = transcript.toLowerCase().trim();
    console.log("Voice command:", command);
    if (command.includes('next')) {
      onNext();
    } else if (command.includes('previous') || command.includes('back')) {
      onPrevious();
    } else if (command.includes('repeat')) {
      onRepeat();
    }
  }, [onNext, onPrevious, onRepeat]);

  const startListening = useCallback(() => {
    if (!isSupported || isListening) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      // Restart listening automatically unless explicitly stopped
      if (recognitionRef.current) {
         recognitionRef.current.start();
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      processResult(transcript);
    };
    
    recognition.start();
    recognitionRef.current = recognition;

  }, [isListening, processResult]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      const recognition = recognitionRef.current;
      recognitionRef.current = null; // Prevent automatic restart
      recognition.stop();
    }
  }, []);

  return { isListening, startListening, stopListening, isSupported };
}