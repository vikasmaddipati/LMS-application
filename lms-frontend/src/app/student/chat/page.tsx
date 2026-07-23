"use client";
import React, { useState } from "react";
import { Search, MoreVertical, Paperclip, Send, Image as ImageIcon, Smile, Phone, Video, MessageSquare } from "lucide-react";

export default function ChatPage() {
  const [activeChat, setActiveChat] = useState<number | null>(1);

  const contacts = [
    { id: 1, name: "Dr. Sarah Chen", role: "Instructor", lastMessage: "Yes, the deadline is extended.", time: "10:42 AM", unread: 0, online: true },
    { id: 2, name: "React Study Group", role: "Group • 12 Members", lastMessage: "Alex: I finally fixed the hydration error!", time: "Yesterday", unread: 3, online: false },
    { id: 3, name: "James Wilson", role: "TA", lastMessage: "Here is the link you requested.", time: "Tuesday", unread: 0, online: true },
  ];

  return (
    <div className="h-[calc(100vh-8rem)] min-h-[600px] flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden mb-12">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-900/50">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {contacts.map(contact => (
            <div 
              key={contact.id}
              onClick={() => setActiveChat(contact.id)}
              className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${activeChat === contact.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300">
                      {contact.name.charAt(0)}
                    </div>
                    {contact.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full"></div>}
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold truncate w-32 ${activeChat === contact.id ? 'text-primary-700 dark:text-primary-400' : 'text-gray-900 dark:text-white'}`}>{contact.name}</h3>
                    <p className="text-xs text-gray-500">{contact.role}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-400 whitespace-nowrap">{contact.time}</span>
              </div>
              <div className="flex justify-between items-center mt-2 pl-13">
                <p className={`text-xs truncate w-48 ${contact.unread > 0 ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                  {contact.lastMessage}
                </p>
                {contact.unread > 0 && (
                  <span className="w-5 h-5 bg-primary-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                    {contact.unread}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      {activeChat ? (
        <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 relative">
          {/* Chat Header */}
          <div className="h-16 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between bg-white dark:bg-gray-900 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300">
                S
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">Dr. Sarah Chen</h3>
                <p className="text-xs text-green-600 font-medium">Online</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-gray-400">
              <button className="hover:text-gray-600 dark:hover:text-gray-200"><Phone size={20} /></button>
              <button className="hover:text-gray-600 dark:hover:text-gray-200"><Video size={20} /></button>
              <button className="hover:text-gray-600 dark:hover:text-gray-200"><MoreVertical size={20} /></button>
            </div>
          </div>

          {/* Chat History */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 flex flex-col-reverse">
            <div className="flex flex-col gap-1 items-end">
               <div className="bg-primary-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-md text-sm shadow-sm">
                 <p>Thank you! Also, is the final project deadline strictly next Friday?</p>
               </div>
               <span className="text-xs text-gray-400">10:41 AM</span>
            </div>
            
            <div className="flex flex-col gap-1 items-start">
               <div className="flex items-end gap-2">
                 <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
                 <div className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-2.5 rounded-2xl rounded-tl-sm max-w-md text-sm shadow-sm">
                   <p>Yes, the deadline is extended to Sunday at midnight to give everyone more time.</p>
                 </div>
               </div>
               <span className="text-xs text-gray-400 ml-8">10:42 AM</span>
            </div>

            <div className="flex flex-col gap-1 items-end">
               <div className="bg-primary-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-md text-sm shadow-sm">
                 <p>Hi Dr. Chen, I had a question about the Strategy Pattern lecture.</p>
               </div>
               <span className="text-xs text-gray-400">10:35 AM</span>
            </div>
          </div>

          {/* Chat Input */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shrink-0">
            <div className="flex items-end gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700">
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"><Paperclip size={20} /></button>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors hidden sm:block"><ImageIcon size={20} /></button>
              <textarea 
                rows={1}
                placeholder="Type your message..."
                className="flex-1 bg-transparent resize-none py-2 px-2 text-sm focus:outline-none text-gray-900 dark:text-white max-h-32"
              ></textarea>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors hidden sm:block"><Smile size={20} /></button>
              <button className="p-2.5 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors shadow-sm">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <MessageSquare size={48} className="mb-4 opacity-20" />
          <p>Select a conversation to start messaging</p>
        </div>
      )}
    </div>
  );
}
