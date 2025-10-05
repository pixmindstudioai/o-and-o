import { useState, useEffect, useRef, useCallback } from 'react';

// Define the interfaces for the browser's SpeechRecognition API to ensure type safety.
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
}

// Extend the global Window interface to include vendor-prefixed implementations.
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

// Get the browser-specific SpeechRecognition API object.
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

/**
 * A custom hook for handling voice input and transcription.
 * @param onTranscript - A callback function that receives the final transcribed text.
 */
export const useVoiceRecognition = (onTranscript: (transcript: string) => void) => {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const browserSupportsSpeechRecognition = !!SpeechRecognitionAPI;

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      setError("הדפדפן שלך אינו תומך בזיהוי קולי.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true; // Keep listening even after a pause.
    recognition.interimResults = true; // Get results as they are being processed.
    recognition.lang = 'he-IL'; // Set language to Hebrew.

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      // Iterate through the results, starting from the last processed one.
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        // If the result is final, append its transcript.
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      // If a final transcript was generated, call the callback.
      if (finalTranscript) {
        onTranscript(finalTranscript);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`שגיאת זיהוי קולי: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      // Ensure listening state is false when recognition ends for any reason.
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, [browserSupportsSpeechRecognition, onTranscript]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setError(null);
      } catch (e) {
        setError("לא ניתן היה להתחיל הקלטה. ודא שיש לך הרשאת מיקרופון.");
        setIsListening(false);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  return {
    isListening,
    startListening,
    stopListening,
    error,
    browserSupportsSpeechRecognition,
  };
};