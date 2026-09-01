import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, User, Check, CheckCheck, Clock, Search, MessageSquare, ArrowLeft, Users, Radio, Trash2, Settings, CheckSquare, Smile, Paperclip, Mic, Star, Mail, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Define TS Interfaces
interface CRMData {
  assignedAgent?: string;
  labels?: string[];
  messageSequence?: string;
  customField?: string;
  notes?: string;
  botReplyOn?: boolean;
  email?: string;
}

interface Conversation {
  _id: string; // phone number
  phone: string;
  contactName: string;
  direction: string;
  content: string;
  timestamp: string;
  status: string;
  crm?: CRMData; // Pulled from the new aggregation
}

interface Message {
  _id: string;
  phone: string;
  direction: 'inbound' | 'outbound';
  content: string;
  status: string;
  timestamp: string;
}

export default function Inbox() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // CRM State for Right Pane
  const [crmState, setCrmState] = useState<CRMData>({
    assignedAgent: '',
    labels: [],
    messageSequence: '',
    customField: '',
    notes: '',
    botReplyOn: true,
    email: ''
  });
  const [newLabelInput, setNewLabelInput] = useState('');
  const [isMarkedAsDone, setIsMarkedAsDone] = useState(false);

  // Colors based on Aerobay Freight
  // Primary Navy: #002e6e
  // Secondary Rust: #a43f17

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

  // Fetch Team Members
  const { data: teamMembersResponse } = useQuery({
    queryKey: ['team-members'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/users/organization/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch team members');
      return res.json();
    }
  });

  const teamMembers = teamMembersResponse?.data || [];

  // Fetch Conversations (Poll every 10 seconds)
  const { data: conversationsResponse, isLoading: isLoadingConversations } = useQuery({
    queryKey: ['whatsapp-conversations'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/whatsapp/inbox/conversations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch conversations');
      return res.json();
    },
    refetchInterval: 10000,
  });

  const conversations: Conversation[] = conversationsResponse?.conversations || [];

  // Fetch Message History (Poll every 5 seconds when a chat is open)
  const { data: messagesResponse, isLoading: isLoadingMessages } = useQuery({
    queryKey: ['whatsapp-messages', selectedPhone],
    queryFn: async () => {
      if (!selectedPhone) return { messages: [], contact: null };
      const res = await fetch(`${API_BASE}/whatsapp/inbox/${selectedPhone}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch messages');
      return res.json();
    },
    enabled: !!selectedPhone,
    refetchInterval: 5000,
  });

  const messages: Message[] = messagesResponse?.messages || [];
  const activeContactCrm = messagesResponse?.contact || {};

  // Update local CRM state when a contact is selected and fetched
  useEffect(() => {
    if (activeContactCrm) {
      setCrmState({
        assignedAgent: activeContactCrm.assignedAgent || '',
        labels: activeContactCrm.labels || [],
        messageSequence: activeContactCrm.messageSequence || '',
        customField: activeContactCrm.customField || '',
        notes: activeContactCrm.notes || '',
        botReplyOn: activeContactCrm.botReplyOn !== false,
        email: activeContactCrm.email || ''
      });
    }
  }, [selectedPhone, activeContactCrm._id]); // depend on ID to avoid infinite loops if ref is different

  // Send Reply Mutation
  const sendReplyMutation = useMutation({
    mutationFn: async (text: string) => {
      if (!selectedPhone) throw new Error('No phone selected');
      const res = await fetch(`${API_BASE}/whatsapp/inbox/${selectedPhone}/reply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send message via WhatsApp Business API');
      }
      return res.json();
    },
    onSuccess: () => {
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['whatsapp-messages', selectedPhone] });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-conversations'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  // Save CRM Mutation
  const saveCrmMutation = useMutation({
    mutationFn: async (data: CRMData) => {
      if (!selectedPhone) throw new Error('No phone selected');
      const res = await fetch(`${API_BASE}/whatsapp/inbox/${selectedPhone}/crm`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save CRM data');
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success('Chat Actions saved');
      queryClient.invalidateQueries({ queryKey: ['whatsapp-conversations'] });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-messages', selectedPhone] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || sendReplyMutation.isPending) return;
    sendReplyMutation.mutate(replyText);
  };

  const handleSaveCRM = () => {
    saveCrmMutation.mutate(crmState);
  };

  const handleAddLabel = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newLabelInput.trim()) {
      e.preventDefault();
      if (!crmState.labels?.includes(newLabelInput.trim())) {
        setCrmState(prev => ({ ...prev, labels: [...(prev.labels || []), newLabelInput.trim()] }));
      }
      setNewLabelInput('');
    }
  };

  const removeLabel = (label: string) => {
    setCrmState(prev => ({ ...prev, labels: prev.labels?.filter(l => l !== label) }));
  };

  const formatTime = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    if (new Date().toDateString() === d.toDateString()) {
      return formatTime(dateString);
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <Check className="w-3 h-3 text-white/60" />;
      case 'delivered': return <CheckCheck className="w-3 h-3 text-white/60" />;
      case 'read': return <CheckCheck className="w-3 h-3 text-blue-300" />;
      case 'failed': return <span className="text-red-300 text-[10px]">Failed</span>;
      default: return <Clock className="w-3 h-3 text-white/60" />;
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.phone.includes(searchQuery) || (c.contactName && c.contactName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedContact = conversations.find(c => c.phone === selectedPhone);
  
  // Calculate if inside 24h window
  const lastCustomerMessage = messages.slice().reverse().find(m => m.direction === 'inbound');
  const isInside24h = lastCustomerMessage 
    ? (new Date().getTime() - new Date(lastCustomerMessage.timestamp).getTime()) < 24 * 60 * 60 * 1000
    : false;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-white overflow-hidden font-sans text-[#3a3a3a] -mx-6 -mt-6 md:-mx-8 md:-mt-8">
      <div className="flex h-full w-full">
        
        {/* ========================================================= */}
        {/* LEFT PANE: Conversations List (approx 25-30% width)       */}
        {/* ========================================================= */}
        <div className={cn(
          "flex flex-col w-full md:w-80 lg:w-[28%] border-r border-zinc-200 bg-[#f7f8f9] transition-all duration-300",
          selectedPhone ? "hidden md:flex" : "flex"
        )}>
          {/* Header & Tabs */}
          <div className="bg-[#002e6e] text-white shrink-0 shadow-sm z-10">
            <div className="p-3 border-b border-white/10 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="w-full pl-9 pr-3 py-1.5 bg-white/10 border-none rounded-md text-sm text-white placeholder-white/50 focus:outline-none focus:ring-1 focus:ring-[#a43f17]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            {/* Filter Icons Tab Bar */}
            <div className="flex justify-between items-center px-4 py-2 bg-[#002e6e]/90 text-white/70">
              <User className="w-5 h-5 cursor-pointer hover:text-white" />
              <Users className="w-5 h-5 cursor-pointer hover:text-white" />
              <Radio className="w-5 h-5 cursor-pointer hover:text-white" />
              <Trash2 className="w-5 h-5 cursor-pointer hover:text-white" />
              <Settings className="w-5 h-5 cursor-pointer hover:text-white" />
              <CheckSquare className="w-5 h-5 cursor-pointer hover:text-white" />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto bg-white">
            {isLoadingConversations ? (
              <div className="flex items-center justify-center h-20 text-zinc-400 text-sm">Loading chats...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex items-center justify-center h-20 text-zinc-400 text-sm">No chats found.</div>
            ) : (
              filteredConversations.map((conv) => (
                <div 
                  key={conv.phone}
                  onClick={() => setSelectedPhone(conv.phone)}
                  className={cn(
                    "flex items-start gap-3 p-3 cursor-pointer hover:bg-[#f0f0f0] border-b border-zinc-100 transition-colors",
                    selectedPhone === conv.phone && "bg-[#002e6e]/5 hover:bg-[#002e6e]/10 border-l-4 border-l-[#a43f17]"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-[#e0e7ff] text-[#002e6e] flex items-center justify-center shrink-0 font-bold text-sm">
                    {conv.contactName && conv.contactName !== 'Unknown Contact' 
                      ? conv.contactName.substring(0,2).toUpperCase() 
                      : <User className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h3 className="font-semibold text-zinc-800 truncate text-sm">
                        {conv.contactName && conv.contactName !== 'Unknown Contact' ? conv.contactName : `+${conv.phone}`}
                      </h3>
                      <span className="text-[10px] text-zinc-500 shrink-0 ml-2">
                        {formatDate(conv.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mb-1">
                      {conv.direction === 'outbound' && <span className="text-[#002e6e]">{getStatusIcon(conv.status)}</span>}
                      <p className="text-xs text-zinc-600 truncate">
                        {conv.content}
                      </p>
                    </div>
                    {/* Tags UI */}
                    {conv.crm?.labels && conv.crm.labels.length > 0 && (
                      <div className="flex gap-1 overflow-hidden">
                        {conv.crm.labels.slice(0, 2).map((l, i) => (
                          <span key={i} className="text-[9px] bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                            {l}
                          </span>
                        ))}
                        {conv.crm.labels.length > 2 && <span className="text-[9px] text-zinc-500">+{conv.crm.labels.length - 2}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTER PANE: Chat Window (approx 45-50% width)            */}
        {/* ========================================================= */}
        <div className={cn(
          "flex flex-col flex-1 bg-[#f0f0f0] relative min-w-0",
          !selectedPhone ? "hidden md:flex items-center justify-center bg-white" : "flex"
        )}>
          {!selectedPhone ? (
            <div className="text-center p-8 bg-white max-w-md mx-auto">
              <div className="w-20 h-20 bg-[#002e6e]/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageSquare className="w-10 h-10 text-[#002e6e]" />
              </div>
              <h2 className="text-2xl font-semibold text-[#002e6e] mb-3 font-serif">Aerobay Freight Communications</h2>
              <p className="text-sm text-[#3a3a3a] leading-relaxed">
                Select a conversation to start messaging and manage CRM actions.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="h-16 px-4 bg-[#002e6e] text-white flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-3">
                  <button 
                    className="md:hidden p-1 -ml-1 rounded-full hover:bg-white/10"
                    onClick={() => setSelectedPhone(null)}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="font-semibold text-sm">
                      {selectedContact?.contactName && selectedContact?.contactName !== 'Unknown Contact' 
                        ? selectedContact.contactName 
                        : `+${selectedPhone}`}
                    </h2>
                    <p className="text-[11px] text-white/70">+{selectedPhone}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="hidden lg:flex relative">
                    <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-white/50" />
                    <input type="text" placeholder="Search..." className="pl-8 pr-2 py-1 text-xs bg-white/10 border-none rounded text-white focus:outline-none w-32" />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="opacity-80">Mark as</span>
                    <button 
                      onClick={() => setIsMarkedAsDone(!isMarkedAsDone)}
                      className={cn(
                        "w-10 h-5 rounded-full transition-colors relative",
                        isMarkedAsDone ? "bg-[#a43f17]" : "bg-white/20"
                      )}
                    >
                      <div className={cn("w-3 h-3 bg-white rounded-full absolute top-1 transition-transform", isMarkedAsDone ? "right-1" : "left-1")} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-[#f8f9fa]">
                {isLoadingMessages ? (
                  <div className="text-center text-[#002e6e] text-sm mt-4 bg-white py-1 px-3 rounded-full shadow-sm mx-auto w-max">
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-zinc-500 text-sm mt-4 bg-white py-1 px-3 rounded-full shadow-sm mx-auto w-max">
                    No previous messages.
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isOutbound = msg.direction === 'outbound';
                    const showDate = index === 0 || new Date(msg.timestamp).toDateString() !== new Date(messages[index - 1].timestamp).toDateString();
                    
                    return (
                      <React.Fragment key={msg._id}>
                        {showDate && (
                          <div className="flex justify-center my-4">
                            <span className="text-[10px] font-semibold tracking-wider text-zinc-500 bg-[#d9e2e8] px-3 py-1 rounded-md shadow-sm">
                              {new Date(msg.timestamp).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        )}
                        <div className={cn("flex", isOutbound ? "justify-end" : "justify-start")}>
                          <div 
                            className={cn(
                              "max-w-[85%] md:max-w-[70%] px-3 py-2 text-[13px] shadow-sm relative group leading-relaxed",
                              isOutbound 
                                ? "bg-[#dcf8c6] text-zinc-900 rounded-t-lg rounded-bl-lg" 
                                : "bg-white text-zinc-900 rounded-t-lg rounded-br-lg"
                            )}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                            <div className="flex items-center justify-end gap-1 mt-1 shrink-0">
                              <span className="text-[9px] text-zinc-500">
                                {formatTime(msg.timestamp)}
                              </span>
                              {isOutbound && (
                                <span className="text-[#002e6e]">
                                  {getStatusIcon(msg.status)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="bg-[#f0f0f0] p-3 shrink-0 border-t border-zinc-200 flex flex-col">
                <form 
                  onSubmit={handleSend}
                  className="flex items-end gap-2 bg-white rounded-lg p-2 border border-zinc-300 focus-within:border-[#002e6e] transition-all"
                >
                  <textarea 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    placeholder="Type a message... (For canned response type '/')" 
                    className="flex-1 max-h-32 min-h-[40px] resize-none outline-none text-sm p-2 bg-transparent text-zinc-800"
                    rows={1}
                  />
                  <div className="flex items-center gap-2 pb-1 pr-1 text-zinc-400">
                    <Smile className="w-5 h-5 hover:text-[#002e6e] cursor-pointer transition-colors" />
                    <Paperclip className="w-5 h-5 hover:text-[#002e6e] cursor-pointer transition-colors" />
                    <button 
                      type="submit"
                      disabled={!replyText.trim() || sendReplyMutation.isPending}
                      className="w-8 h-8 rounded-full bg-[#a43f17] text-white flex items-center justify-center hover:bg-[#8b3513] disabled:opacity-50 disabled:hover:bg-[#a43f17] transition-colors shadow-sm ml-1"
                    >
                      {sendReplyMutation.isPending ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 -ml-0.5" />
                      )}
                    </button>
                    <div className="h-6 w-px bg-zinc-200 mx-1"></div>
                    <Star className="w-4 h-4 hover:text-[#a43f17] cursor-pointer transition-colors" />
                    <Mail className="w-4 h-4 hover:text-[#002e6e] cursor-pointer transition-colors" />
                    <Mic className="w-4 h-4 hover:text-[#002e6e] cursor-pointer transition-colors" />
                  </div>
                </form>
              </div>
            </>
          )}
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANE: Chat Actions / CRM (approx 22-25% width)      */}
        {/* ========================================================= */}
        {selectedPhone && (
          <div className="hidden lg:flex flex-col w-72 xl:w-80 border-l border-zinc-200 bg-white overflow-y-auto shrink-0">
            <div className="p-4 border-b border-zinc-100 flex justify-between items-center bg-[#f7f8f9]">
              <h3 className="font-semibold text-sm text-[#002e6e] font-serif">Chat Actions</h3>
              <button className="text-[10px] border border-zinc-200 px-2 py-1 rounded bg-white hover:bg-zinc-50">◂ Actions</button>
            </div>
            
            <div className="p-4 space-y-5 text-sm">
              {/* Assigned Agent */}
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Assigned Agent</label>
                <select 
                  className="w-full border border-zinc-200 rounded p-1.5 text-sm focus:outline-none focus:border-[#002e6e] bg-white text-zinc-700"
                  value={crmState.assignedAgent}
                  onChange={(e) => setCrmState({...crmState, assignedAgent: e.target.value})}
                >
                  <option value="">Select Agent</option>
                  {teamMembers.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.name || member.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Labels */}
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Labels (Type a name and hit enter to create new label)</label>
                <div className="border border-zinc-200 rounded p-1.5 min-h-[40px] flex flex-wrap gap-1 bg-white focus-within:border-[#002e6e]">
                  {crmState.labels?.map((label, idx) => (
                    <div key={idx} className="bg-zinc-100 border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded text-[11px] flex items-center gap-1">
                      {label}
                      <button onClick={() => removeLabel(label)} className="hover:text-red-500">×</button>
                    </div>
                  ))}
                  <input 
                    type="text" 
                    className="flex-1 min-w-[60px] outline-none text-xs bg-transparent text-zinc-700"
                    placeholder={crmState.labels?.length ? "" : "Add label..."}
                    value={newLabelInput}
                    onChange={(e) => setNewLabelInput(e.target.value)}
                    onKeyDown={handleAddLabel}
                  />
                </div>
              </div>

              {/* Message Sequence */}
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Message Sequence</label>
                <select 
                  className="w-full border border-zinc-200 rounded p-1.5 text-sm focus:outline-none focus:border-[#002e6e] bg-white text-zinc-700"
                  value={crmState.messageSequence}
                  onChange={(e) => setCrmState({...crmState, messageSequence: e.target.value})}
                >
                  <option value="">Select Sequence</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="followup">Follow-up</option>
                </select>
              </div>

              {/* Assigned Custom Fields */}
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Assigned Custom Fields</label>
                <select 
                  className="w-full border border-zinc-200 rounded p-1.5 text-sm focus:outline-none focus:border-[#002e6e] bg-white text-zinc-700"
                  value={crmState.customField}
                  onChange={(e) => setCrmState({...crmState, customField: e.target.value})}
                >
                  <option value="">Select Custom Field</option>
                  <option value="vip">VIP Client</option>
                  <option value="lead">New Lead</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs text-zinc-500">Notes</label>
                  <button className="text-[#002e6e] text-[11px] hover:underline">+ Add Note</button>
                </div>
                <textarea 
                  className="w-full border border-zinc-200 rounded p-2 text-sm focus:outline-none focus:border-[#002e6e] bg-white text-zinc-700 h-20 resize-none"
                  placeholder="Enter private notes here..."
                  value={crmState.notes}
                  onChange={(e) => setCrmState({...crmState, notes: e.target.value})}
                />
              </div>

              {/* Save Button */}
              <button 
                onClick={handleSaveCRM}
                disabled={saveCrmMutation.isPending}
                className="bg-[#002e6e] text-white px-4 py-1.5 rounded text-sm font-semibold hover:bg-[#001c44] transition-colors w-max disabled:opacity-70"
              >
                {saveCrmMutation.isPending ? 'Saving...' : '💾 Save Changes'}
              </button>

              <hr className="border-zinc-100" />

              {/* Status Indicators */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-green-500" />
                    <span className={cn("text-xs font-semibold", isInside24h ? "text-green-500" : "text-red-500")}>
                      {isInside24h ? "Inside 24 hour window." : "Outside 24 hour window."}
                    </span>
                  </div>
                  {isInside24h && (
                    <div className="flex gap-1">
                      <span className="border border-green-200 text-green-600 px-1 py-0.5 text-[9px] rounded">15</span>
                      <span className="border border-green-200 text-green-600 px-1 py-0.5 text-[9px] rounded">31</span>
                      <span className="border border-green-200 text-green-600 px-1 py-0.5 text-[9px] rounded">5</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs text-zinc-600">
                    Subscribed ({formatDate(conversations.find(c => c.phone === selectedPhone)?.timestamp || new Date().toISOString())})
                  </span>
                </div>

                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-zinc-500" />
                    <input 
                      type="email" 
                      placeholder="Add email address..."
                      className="text-xs bg-transparent border-none outline-none focus:ring-0 p-0 text-zinc-700 w-full"
                      value={crmState.email}
                      onChange={(e) => setCrmState({...crmState, email: e.target.value})}
                      onBlur={handleSaveCRM} // Auto-save on blur
                    />
                  </div>
                  <Tag className="w-3 h-3 text-zinc-300 group-hover:text-[#a43f17] cursor-pointer" />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-zinc-500" />
                    <span className="text-xs text-zinc-600">Bot Reply</span>
                  </div>
                  <button 
                    onClick={() => {
                      const newVal = !crmState.botReplyOn;
                      setCrmState({...crmState, botReplyOn: newVal});
                    }}
                    className={cn(
                      "w-8 h-4 rounded-full transition-colors relative",
                      crmState.botReplyOn ? "bg-[#002e6e]" : "bg-zinc-200"
                    )}
                  >
                    <div className={cn("w-3 h-3 bg-white rounded-full absolute top-0.5 transition-transform", crmState.botReplyOn ? "right-0.5" : "left-0.5")} />
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
