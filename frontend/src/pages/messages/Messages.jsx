import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import api from '../../services/api'

const roleColors = { farmer:'bg-green-100 text-green-700', seed_seller:'bg-yellow-100 text-yellow-700', supplier:'bg-blue-100 text-blue-700', buyer:'bg-gray-100 text-gray-700', admin:'bg-purple-100 text-purple-700' }

export default function Messages() {
  const { userId } = useParams()
  const { user } = useAuth()
  const { socket, onlineUsers, sendMessage: socketSend } = useSocket()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [users, setUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [activeUser, setActiveUser] = useState(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const [showUsers, setShowUsers] = useState(false)
  const [search, setSearch] = useState('')
  const messagesEndRef = useRef(null)
  const typingRef = useRef(null)

  useEffect(() => {
    api.get('/messages/conversations').then(r => setConversations(r.data.conversations)).catch(() => {})
    api.get('/messages/users').then(r => setUsers(r.data.users)).catch(() => {})
  }, [])

  useEffect(() => {
    if (userId) {
      const usr = users.find(u => u._id === userId)
      if (usr) openConversation(usr)
    }
  }, [userId, users])

  useEffect(() => {
    if (!socket) return
    const cleanup = onMessage((msg) => {
      if (activeUser && (msg.sender._id === activeUser._id || msg.sender === activeUser._id)) {
        setMessages(prev => [...prev, msg])
      }
      setConversations(prev => prev.map(c => {
        const isParticipant = c.participants?.some(p => (p._id || p) === (msg.sender._id || msg.sender))
        return isParticipant ? { ...c, lastMessage: msg.content, lastMessageAt: new Date() } : c
      }))
    })
    socket.on('typing:show', ({ senderName }) => { setTyping(true) })
    socket.on('typing:hide', () => setTyping(false))
    return () => { cleanup?.(); socket?.off('typing:show'); socket?.off('typing:hide') }
  }, [socket, activeUser])

  const onMessage = useCallback((cb) => {
    if (socket) {
      socket.on('message:receive', cb)
      return () => socket.off('message:receive', cb)
    }
  }, [socket])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const openConversation = async (otherUser) => {
    setActiveUser(otherUser)
    navigate(`/messages/${otherUser._id}`, { replace: true })
    try {
      const { data } = await api.get(`/messages/${otherUser._id}`)
      setMessages(data.messages)
    } catch { setMessages([]) }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeUser || sending) return
    setSending(true)
    try {
      const { data } = await api.post('/messages', { receiverId: activeUser._id, content: text.trim() })
      setMessages(prev => [...prev, data.message])
      socketSend?.(activeUser._id, data.message)
      setText('')
      setConversations(prev => {
        const exists = prev.find(c => c.participants?.some(p => (p._id || p) === activeUser._id))
        if (exists) return prev.map(c => c.participants?.some(p => (p._id || p) === activeUser._id) ? { ...c, lastMessage: data.message.content, lastMessageAt: new Date() } : c)
        return [{ participants: [user, activeUser], lastMessage: data.message.content, lastMessageAt: new Date() }, ...prev]
      })
    } catch {}
    setSending(false)
  }

  const handleTyping = (e) => {
    setText(e.target.value)
    if (socket && activeUser) {
      socket.emit('typing:start', { receiverId: activeUser._id, senderName: user.name })
      clearTimeout(typingRef.current)
      typingRef.current = setTimeout(() => socket.emit('typing:stop', { receiverId: activeUser._id }), 1500)
    }
  }

  const isOnline = (uid) => onlineUsers?.includes(uid)

  const getOtherParticipant = (conv) => conv.participants?.find(p => (p._id || p) !== user._id)

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.role.includes(search.toLowerCase()))

  return (
    <DashboardLayout title="Messages" subtitle="Chat with farmers, sellers, and suppliers">
      <div className="flex h-[calc(100vh-10rem)] bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Sidebar */}
        <div className={`${activeUser ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col border-r border-gray-100`}>
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900">Conversations</h3>
              <button onClick={() => setShowUsers(!showUsers)} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                <span>+</span> New
              </button>
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field text-sm py-2" />
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* New chat user list */}
            {(showUsers || search) && filteredUsers.map(u => (
              <button key={u._id} onClick={() => { openConversation(u); setShowUsers(false); setSearch('') }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left">
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.charAt(0)}
                  </div>
                  {isOnline(u._id) && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${roleColors[u.role]}`}>{u.role?.replace('_',' ')}</span>
                </div>
              </button>
            ))}

            {/* Conversations */}
            {!search && !showUsers && conversations.map(conv => {
              const other = getOtherParticipant(conv)
              if (!other) return null
              const otherId = other._id || other
              const otherName = other.name || 'User'
              return (
                <button key={conv._id} onClick={() => openConversation(other._id ? other : users.find(u => u._id === other) || { _id: other, name: 'User' })}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left ${activeUser?._id === otherId ? 'bg-primary-50 border-r-2 border-primary-500' : ''}`}>
                  <div className="relative flex-shrink-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold overflow-hidden">
                      {other.avatar ? <img src={other.avatar} alt="" className="w-full h-full object-cover" /> : otherName.charAt(0)}
                    </div>
                    {isOnline(otherId) && <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="font-semibold text-gray-900 text-sm truncate">{otherName}</p>
                      <p className="text-xs text-gray-400 ml-2 flex-shrink-0">{conv.lastMessageAt ? new Date(conv.lastMessageAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : ''}</p>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage || 'Start a conversation'}</p>
                  </div>
                </button>
              )
            })}

            {conversations.length === 0 && !showUsers && !search && (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm gap-2">
                <span className="text-3xl">💬</span>
                <p>No conversations yet</p>
                <button onClick={() => setShowUsers(true)} className="text-primary-600 text-xs hover:underline">Start one →</button>
              </div>
            )}
          </div>
        </div>

        {/* Chat area */}
        {activeUser ? (
          <div className="flex-1 flex flex-col">
            {/* Chat header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
              <button onClick={() => { setActiveUser(null); navigate('/messages') }} className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold overflow-hidden">
                  {activeUser.avatar ? <img src={activeUser.avatar} alt="" className="w-full h-full object-cover" /> : activeUser.name?.charAt(0)}
                </div>
                {isOnline(activeUser._id) && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">{activeUser.name}</p>
                <p className="text-xs text-gray-500">{isOnline(activeUser._id) ? '🟢 Online' : 'Offline'}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                  <span className="text-5xl">👋</span>
                  <p className="font-medium text-gray-600">Say hello to {activeUser.name}!</p>
                  <p className="text-sm">Messages are end-to-end delivered in real time.</p>
                </div>
              )}
              {messages.map((msg, i) => {
                const isMe = msg.sender?._id === user._id || msg.sender === user._id
                return (
                  <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    {!isMe && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 self-end">
                        {activeUser.name?.charAt(0)}
                      </div>
                    )}
                    <div className={`max-w-xs lg:max-w-md group`}>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'}`}>
                        {msg.content}
                      </div>
                      <p className={`text-xs text-gray-400 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                        {isMe && msg.read && ' · ✓✓'}
                      </p>
                    </div>
                  </div>
                )
              })}
              {typing && (
                <div className="flex items-center gap-2">
                  <div className="bg-white rounded-2xl px-4 py-2.5 shadow-sm border border-gray-100">
                    <div className="flex gap-1">
                      {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="flex gap-2 p-4 bg-white border-t border-gray-100">
              <input value={text} onChange={handleTyping} placeholder={`Message ${activeUser.name}...`} className="flex-1 px-4 py-3 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition-all" />
              <button type="submit" disabled={!text.trim() || sending} className="w-11 h-11 flex-shrink-0 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all active:scale-95">
                <svg className="w-4 h-4 rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </form>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center gap-4 text-gray-400">
            <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center text-4xl">💬</div>
            <div className="text-center">
              <p className="font-semibold text-gray-700 text-lg">Select a conversation</p>
              <p className="text-sm mt-1">Choose from your conversations or start a new one</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
