import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { AmalaSpot, User } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { ArrowUpIcon } from './icons/ArrowUpIcon';

interface AgenticIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (spotData: Omit<AmalaSpot, 'place_id' | 'rating' | 'user_ratings_total'>) => void;
  user: User;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

const AgenticIntakeModal: React.FC<AgenticIntakeModalProps> = ({ isOpen, onClose, onSubmit, user }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // State machine for spot submission
  const [submissionState, setSubmissionState] = useState('idle');
  const [spotData, setSpotData] = useState<Partial<AmalaSpot>>({});

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
        // Reset state on open
        setMessages([]);
        setUserInput('');
        setIsLoading(false);
        setSubmissionState('idle');
        setSpotData({});
        
        const initializeChat = async () => {
            if (!process.env.API_KEY) {
                setMessages([{ sender: 'ai', text: "Configuration Error: The Gemini API key is missing. To use the AI agent, please add your Gemini API key as an environment variable named 'API_KEY' in your hosting provider's settings (e.g., Vercel) and then reopen this agent." }]);
                return;
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const chatSession = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: `You are a friendly and helpful agent for an app called AmalaSpots. Your goal is to help users add new Amala spots. Be conversational and guide them through the process. When they are done, say a specific phrase: "SUBMISSION_COMPLETE".`,
                },
            });
            setChat(chatSession);
            setIsLoading(true);
            try {
                const response = await chatSession.sendMessage({ message: `My name is ${user.name}. Start a new conversation with me.` });
                setMessages([{ sender: 'ai', text: response.text }]);
            } catch (e) {
                console.error(e);
                setMessages([{ sender: 'ai', text: "Sorry, I'm having trouble connecting. Please try again later." }]);
            } finally {
                setIsLoading(false);
            }
        };
        initializeChat();
        
        // Setup Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setUserInput(transcript);
                handleSend(transcript);
                setIsListening(false);
            };
            recognition.onend = () => setIsListening(false);
            recognitionRef.current = recognition;
        }

    }
  }, [isOpen, user.name]);
  
  const handleSend = async (text: string) => {
    const messageText = text.trim();
    if (!messageText || !chat || isLoading) return;

    const newMessages: Message[] = [...messages, { sender: 'user', text: messageText }];
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    try {
        const response = await chat.sendMessage({ message: messageText });
        
        if (response.text.includes("SUBMISSION_COMPLETE")) {
            // Here you would parse the chat history to extract the spot data.
            // For this example, we'll use a mock submission.
             onSubmit({ 
                 name: 'AI Submitted Spot', 
                 vicinity: 'Generated via conversation', 
                 description: 'This spot was added using the AI Agent.',
                 submittedBy: user.name,
             });
            onClose();
        } else {
             setMessages([...newMessages, { sender: 'ai', text: response.text }]);
        }
    } catch (e) {
        console.error(e);
        setMessages([...newMessages, { sender: 'ai', text: "I encountered an error. Could you please rephrase?" }]);
    } finally {
        setIsLoading(false);
    }
  };
  
  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
    } else {
        recognitionRef.current.start();
        setIsListening(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-white/10 flex justify-between items-center"><div className="flex items-center gap-3"><SparklesIcon className="w-6 h-6 text-brand-orange" /><h2 className="text-lg font-semibold text-white">AI Agent</h2></div><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-white/10 hover:text-white"><CloseIcon className="w-6 h-6" /></button></header>
        
        <div ref={chatContainerRef} className="p-4 flex-grow overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
                <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender === 'ai' && <img src="https://picsum.photos/seed/ai-agent/100/100" alt="AI Avatar" className="w-8 h-8 rounded-full" />}
                    <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-orange text-white rounded-br-none' : 'bg-brand-dark text-gray-200 rounded-bl-none'}`}>
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                    </div>
                     {msg.sender === 'user' && <img src={user.avatarUrl} alt="User Avatar" className="w-8 h-8 rounded-full" />}
                </div>
            ))}
            {isLoading && <div className="flex justify-start"><div className="p-3 rounded-2xl bg-brand-dark text-gray-200 rounded-bl-none"><span className="animate-pulse">...</span></div></div>}
        </div>

        <footer className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2 bg-brand-dark rounded-full p-2">
            <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend(userInput)} placeholder="Type or speak..." className="flex-grow bg-transparent text-white placeholder-gray-400 focus:outline-none px-3" />
            <button onClick={toggleListening} className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500' : 'bg-brand-dark-gray'}`}><MicrophoneIcon className="w-6 h-6 text-white" /></button>
            <button onClick={() => handleSend(userInput)} className="p-2 rounded-full bg-brand-orange"><ArrowUpIcon className="w-6 h-6 text-white" /></button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AgenticIntakeModal;