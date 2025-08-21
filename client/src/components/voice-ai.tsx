import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MicOff, Volume2, VolumeX, MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

// TypeScript declarations for Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface VoiceAIProps {
  className?: string;
}

export function VoiceAI({ className }: VoiceAIProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      if (recognitionRef.current) {
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setTranscript(transcript);
          handleVoiceInput(transcript);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript("");
      setResponse("");
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleVoiceInput = async (text: string) => {
    setIsLoading(true);
    try {
      // Try to use your ElevenLabs agent through Python server
      const response = await fetch('/api/voice/conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text }),
      });

      if (response.ok) {
        const data = await response.json();
        setResponse(data.response);
        
        // If there's an audio URL from the agent, play it directly
        if (data.audio_url && data.audio_url.length > 0) {
          console.log('Playing ElevenLabs audio from agent');
          if (audioRef.current) {
            audioRef.current.pause();
          }
          
          // Create new audio element with the ElevenLabs audio
          audioRef.current = new Audio(data.audio_url);
          audioRef.current.onended = () => {
            console.log('ElevenLabs audio finished');
            setIsPlaying(false);
          };
          audioRef.current.onerror = (error) => {
            console.error('Audio playback error:', error);
            setIsPlaying(false);
            // Fall back to browser speech on audio error
            speakText(data.response);
          };
          
          setIsPlaying(true);
          try {
            await audioRef.current.play();
            console.log('ElevenLabs audio started playing');
          } catch (playError) {
            console.error('Audio play error:', playError);
            setIsPlaying(false);
            // Fall back to browser speech if play fails
            await speakText(data.response);
          }
        } else {
          console.log('No audio URL from agent, using browser speech');
          // Fall back to browser speech if no audio URL
          await speakText(data.response);
        }
      } else {
        // Fall back to local responses if agent fails
        const aiResponse = generateGalaResponse(text);
        setResponse(aiResponse);
        await speakText(aiResponse);
      }
    } catch (error) {
      console.error('Error processing voice input:', error);
      // Fall back to local responses
      const aiResponse = generateGalaResponse(text);
      setResponse(aiResponse);
      await speakText(aiResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const generateGalaResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();
    
    // Date and time questions
    if (lowerInput.includes('when') || lowerInput.includes('date') || lowerInput.includes('time') || lowerInput.includes('schedule')) {
      return "The 4th Annual Hispanic Heritage Gala & Award is on Thursday, October 10th, 2025, from 6:00 PM to 11:00 PM. We'll have cocktails, dinner, dancing, and exciting live and silent auctions!";
    }
    
    // Ticket pricing and purchasing
    if (lowerInput.includes('ticket') || lowerInput.includes('buy') || lowerInput.includes('purchase') || lowerInput.includes('price') || lowerInput.includes('cost')) {
      return "We have three ticket categories: VIP tables at $150 per person with 8 seats, Premium tables at $75 per person with 10 seats, and General admission at $50 per person with 10 seats. You can select your preferred table when purchasing!";
    }
    
    // Location and venue details
    if (lowerInput.includes('location') || lowerInput.includes('where') || lowerInput.includes('venue') || lowerInput.includes('address')) {
      return "The gala will be held at the beautiful Winter Park Events Center Grand Ballroom, located at 1050 West Morse Boulevard in Winter Park, Florida. It's a stunning venue perfect for our celebration!";
    }
    
    // Sponsorship opportunities
    if (lowerInput.includes('sponsor') || lowerInput.includes('partnership') || lowerInput.includes('business') || lowerInput.includes('corporate')) {
      return "We offer several sponsorship levels ranging from $2,500 to $25,000. Each level includes benefits like reserved seating, program recognition, logo placement, and networking opportunities. Would you like specific details?";
    }
    
    // Auction information
    if (lowerInput.includes('auction') || lowerInput.includes('bid') || lowerInput.includes('items') || lowerInput.includes('prizes')) {
      return "We'll have both live and silent auctions featuring amazing items and experiences! The silent auction starts when doors open, and our exciting live auction happens during the evening. All proceeds support Alianza Center's programs.";
    }
    
    // About Alianza Center
    if (lowerInput.includes('alianza') || lowerInput.includes('center') || lowerInput.includes('mission') || lowerInput.includes('about') || lowerInput.includes('organization')) {
      return "Alianza Center empowers the Hispanic community through education, cultural preservation, and community building. This gala celebrates our heritage while raising funds for our year-round programs serving Central Florida families.";
    }
    
    // Entertainment and program
    if (lowerInput.includes('entertainment') || lowerInput.includes('music') || lowerInput.includes('dancing') || lowerInput.includes('program') || lowerInput.includes('awards')) {
      return "Our gala features cocktails, delicious dinner, live music, dancing, and our prestigious Hispanic Heritage Awards ceremony recognizing outstanding community leaders. It's a full evening of celebration!";
    }
    
    // Dress code questions
    if (lowerInput.includes('dress') || lowerInput.includes('attire') || lowerInput.includes('wear') || lowerInput.includes('formal')) {
      return "The dress code is cocktail attire to black-tie optional. We encourage you to dress to celebrate in style! Many guests enjoy incorporating elements that celebrate their Hispanic heritage.";
    }
    
    // Donation questions
    if (lowerInput.includes('donate') || lowerInput.includes('donation') || lowerInput.includes('contribute') || lowerInput.includes('support')) {
      return "Thank you for wanting to support our mission! You can make donations through our website, and all contributions help fund our educational programs, cultural events, and community services.";
    }
    
    // Past gala questions
    if (lowerInput.includes('past') || lowerInput.includes('previous') || lowerInput.includes('last year') || lowerInput.includes('before')) {
      return "This is our 4th Annual gala! Our past events have been wonderful celebrations of Hispanic culture, featuring traditional music, authentic cuisine, and inspiring award ceremonies honoring community leaders.";
    }
    
    // Food and dining
    if (lowerInput.includes('food') || lowerInput.includes('dinner') || lowerInput.includes('menu') || lowerInput.includes('meal')) {
      return "We'll be serving a delicious dinner featuring both traditional Hispanic cuisine and contemporary dishes. The menu celebrates the rich culinary traditions of our Hispanic heritage.";
    }
    
    // Networking and community
    if (lowerInput.includes('network') || lowerInput.includes('community') || lowerInput.includes('meet') || lowerInput.includes('connect')) {
      return "The gala is a wonderful opportunity to network with Hispanic business leaders, community advocates, and cultural ambassadors. You'll connect with people who share a passion for celebrating and preserving our heritage.";
    }
    
    // Thank you responses
    if (lowerInput.includes('thank') || lowerInput.includes('thanks') || lowerInput.includes('appreciate')) {
      return "¡De nada! You're very welcome! We're excited to celebrate Hispanic Heritage Month with you at our gala. ¡Esperamos verte allí!";
    }
    
    // Greetings
    if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey') || lowerInput.includes('hola')) {
      return "¡Hola! Welcome to the Hispanic Heritage Gala website. I'm here to help you with information about our October 10th celebration. What would you like to know?";
    }
    
    // Default comprehensive response
    return "¡Bienvenidos! Welcome to the 4th Annual Hispanic Heritage Gala & Award on October 10th, 2025! I'm here to help with information about tickets, sponsorship, our venue, auctions, entertainment, or anything else about our celebration of Hispanic heritage and culture. How can I assist you?";
  };

  const speakText = async (text: string) => {
    try {
      setIsPlaying(true);
      
      // Use browser's built-in speech synthesis for reliable voice
      if ('speechSynthesis' in window) {
        // Cancel any existing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Configure voice settings for much better quality and natural sound
        utterance.rate = 0.9;     // Slightly faster for more natural flow
        utterance.pitch = 1.0;    // Natural pitch
        utterance.volume = 0.9;   // Slightly softer for pleasantness
        utterance.lang = 'en-US'; // Ensure English pronunciation
        
        // Get all available voices and select the best one
        const voices = window.speechSynthesis.getVoices();
        
        // Log all available voices for debugging
        console.log('All available voices:', voices.map(v => `${v.name} (${v.lang}) - ${v.localService ? 'Local' : 'Remote'}`));
        
        // Priority list for high-quality voices
        const highQualityVoices = [
          'Google UK English Female',
          'Google US English',
          'Microsoft Zira - English (United States)',
          'Microsoft Hazel - English (Great Britain)', 
          'Samantha',
          'Karen',
          'Serena',
          'Allison',
          'Fiona',
          'Susan',
          'Victoria',
          'Alex'
        ];
        
        // Find the best available voice from our priority list
        let preferredVoice = null;
        for (const targetVoice of highQualityVoices) {
          preferredVoice = voices.find(voice => 
            voice.name.toLowerCase().includes(targetVoice.toLowerCase())
          );
          if (preferredVoice) break;
        }
        
        // If no priority voice found, try any English voice that's not male or robotic
        if (!preferredVoice) {
          preferredVoice = voices.find(voice => 
            voice.lang.startsWith('en') && 
            !voice.name.toLowerCase().includes('male') &&
            !voice.name.toLowerCase().includes('david') &&
            !voice.name.toLowerCase().includes('robot') &&
            voice.localService // Prefer local voices for better quality
          );
        }
        
        // Final fallback to any English voice
        if (!preferredVoice) {
          preferredVoice = voices.find(voice => voice.lang.startsWith('en'));
        }
        
        // Function to speak with the best available voice
        const doSpeak = () => {
          if (preferredVoice) {
            utterance.voice = preferredVoice;
            console.log('Using voice:', preferredVoice.name, '- Quality:', preferredVoice.localService ? 'Local (High)' : 'Remote (Medium)');
          } else {
            console.log('No suitable voice found, using system default');
            console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
          }
          
          utterance.onstart = () => {
            setIsPlaying(true);
            console.log('Speech started');
          };
          
          utterance.onend = () => {
            setIsPlaying(false);
            console.log('Speech ended');
          };
          
          utterance.onerror = (event) => {
            console.error('Speech error:', event);
            setIsPlaying(false);
          };
          
          window.speechSynthesis.speak(utterance);
        };
        
        // Sometimes voices need time to load, especially on first page load
        if (voices.length === 0) {
          console.log('Voices not loaded yet, waiting...');
          const handleVoicesChanged = () => {
            console.log('Voices loaded, retrying speech');
            window.speechSynthesis.onvoiceschanged = null; // Remove listener
            speakText(text); // Retry with loaded voices
          };
          window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
        } else {
          doSpeak();
        }
      } else {
        setIsPlaying(false);
        console.error('Speech synthesis not supported');
      }
    } catch (error) {
      console.error('Error playing speech:', error);
      setIsPlaying(false);
    }
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 z-50",
          className
        )}
        size="lg"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-80 shadow-xl z-50 border-pink-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
            <span className="font-semibold text-pink-800">Gala Assistant</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="space-y-4">
          {/* Voice Controls */}
          <div className="flex gap-2">
            <Button
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading}
              className={cn(
                "flex-1",
                isListening 
                  ? "bg-red-500 hover:bg-red-600" 
                  : "bg-pink-600 hover:bg-pink-700"
              )}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4 mr-2" />
                  Stop
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Speak
                </>
              )}
            </Button>
            
            <Button
              onClick={isPlaying ? stopSpeaking : undefined}
              disabled={!isPlaying}
              variant="outline"
              size="sm"
              className="px-3"
            >
              {isPlaying ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          {/* Status and Conversation */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {isListening && (
              <div className="text-sm text-pink-600 bg-pink-50 p-2 rounded">
                🎤 Listening...
              </div>
            )}
            
            {isLoading && (
              <div className="text-sm text-purple-600 bg-purple-50 p-2 rounded">
                🤔 Thinking...
              </div>
            )}
            
            {transcript && (
              <div className="text-sm bg-gray-100 p-2 rounded">
                <strong>You:</strong> {transcript}
              </div>
            )}
            
            {response && (
              <div className="text-sm bg-pink-50 p-2 rounded border border-pink-200">
                <strong>Assistant:</strong> {response}
              </div>
            )}
            
            {!transcript && !response && !isListening && !isLoading && (
              <div className="text-sm text-gray-600 text-center py-4">
                Click "Speak" to ask me about the Hispanic Heritage Gala!
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}