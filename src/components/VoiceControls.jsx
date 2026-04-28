import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

// ─── Voice Input (Speech-to-Text) ────────────────────────────────────────────

export function VoiceMicButton({ onTranscript, disabled }) {
    const [listening, setListening] = useState(false);
    const [supported, setSupported] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            setSupported(true);
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                onTranscript(transcript);
                setListening(false);
            };
            recognitionRef.current.onerror = () => setListening(false);
            recognitionRef.current.onend = () => setListening(false);
        }
        return () => recognitionRef.current?.abort();
    }, []);

    const toggle = () => {
        if (!supported) return;
        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
        } else {
            try {
                recognitionRef.current?.start();
                setListening(true);
            } catch { setListening(false); }
        }
    };

    if (!supported) return null;

    return (
        <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggle}
            disabled={disabled}
            title={listening ? 'Stop recording' : 'Speak to Aria'}
            className={`flex-shrink-0 w-10 h-10 rounded-xl transition-all flex items-center justify-center relative ${listening
                    ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                    : 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-purple-400 hover:border-purple-500/40 hover:bg-purple-500/10'
                }`}
        >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {listening && (
                <motion.span
                    className="absolute inset-0 rounded-xl border-2 border-red-500"
                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                />
            )}
        </motion.button>
    );
}

// ─── TTS Voice Readout Button ─────────────────────────────────────────────────

export function TTSButton({ text }) {
    const [speaking, setSpeaking] = useState(false);
    const [supported] = useState(() => 'speechSynthesis' in window);

    const speak = () => {
        if (!supported || !text) return;
        if (speaking) {
            window.speechSynthesis.cancel();
            setSpeaking(false);
            return;
        }
        // Strip markdown for cleaner speech
        const cleanText = text
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/•/g, '')
            .replace(/#{1,6}\s/g, '')
            .slice(0, 1500); // limit length

        const utt = new SpeechSynthesisUtterance(cleanText);
        utt.rate = 0.95;
        utt.pitch = 1.05;
        utt.volume = 1;
        // Prefer a female voice if available (Aria!)
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find((v) =>
            v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('samantha') ||
            v.name.toLowerCase().includes('karen') ||
            v.name.toLowerCase().includes('victoria') ||
            v.name.toLowerCase().includes('zira')
        );
        if (preferred) utt.voice = preferred;

        utt.onend = () => setSpeaking(false);
        utt.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utt);
        setSpeaking(true);
    };

    if (!supported) return null;

    return (
        <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={speak}
            title={speaking ? 'Stop reading' : 'Read aloud'}
            className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg border transition-all ${speaking
                    ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400'
                    : 'bg-transparent border-zinc-800 text-zinc-600 hover:text-indigo-300 hover:border-indigo-500/30 hover:bg-indigo-500/5'
                }`}
        >
            {speaking
                ? <><VolumeX className="h-2.5 w-2.5" /> Stop</>
                : <><Volume2 className="h-2.5 w-2.5" /> Read</>
            }
        </motion.button>
    );
}
