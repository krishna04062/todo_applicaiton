import React, { useEffect, useState } from 'react';
import './ChatModule.css';

function ChatModule({ token, onClose }) {
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [activeFriend, setActiveFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');
  const [requestingId, setRequestingId] = useState(null);
  const [sentUserIds, setSentUserIds] = useState([]);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const fetchFriends = async () => {
    try {
      const res = await fetch('/api/chat/friends', { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load friends');
      const data = await res.json();
      setFriends(data.filter((f) => f.status === 'accepted'));
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/chat/friends/requests', { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load requests');
      const data = await res.json();
      setRequests(data);
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const searchUsers = async () => {
    try {
      const q = search.trim();
      if (!q) {
        setSearchResults([]);
        return;
      }
      const res = await fetch(`/api/chat/users?q=${encodeURIComponent(q)}`, { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to search users');
      const data = await res.json();
      setSearchResults(data);
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const sendFriendRequest = async (friendId) => {
    try {
      setRequestingId(friendId);
      const res = await fetch('/api/chat/friends/request', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ friendId }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to send request');
      }
      setSentUserIds((prev) => (prev.includes(friendId) ? prev : [...prev, friendId]));
      await fetchRequests();
      await fetchFriends();
    } catch (e) {
      console.error(e);
      setError(e.message);
    } finally {
      setRequestingId(null);
    }
  };

  const respondToRequest = async (friendshipId, action) => {
    try {
      const res = await fetch('/api/chat/friends/respond', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ friendshipId, action }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to respond');
      }
      await fetchRequests();
      await fetchFriends();
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  const loadMessages = async (friend) => {
    if (!friend) return;
    setLoadingMessages(true);
    setError('');
    try {
      const res = await fetch(`/api/chat/messages/${friend.friend_id}`, { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load messages');
      const data = await res.json();
      setMessages(data);
    } catch (e) {
      console.error(e);
      setError(e.message);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSelectFriend = (friend) => {
    setActiveFriend(friend);
    loadMessages(friend);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeFriend || !newMessage.trim()) return;
    try {
      const res = await fetch(`/api/chat/messages/${activeFriend.friend_id}`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ content: newMessage }),
      });
      if (!res.ok) throw new Error('Failed to send message');
      const msg = await res.json();
      setMessages((prev) => [...prev, msg]);
      setNewMessage('');
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  useEffect(() => {
    fetchFriends();
    fetchRequests();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="chat-overlay" onClick={onClose}>
      <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chat-header">
          <h2>💬 Chat with Friends</h2>
          <button className="chat-close" onClick={onClose} aria-label="Close chat">×</button>
        </div>
        <div className="chat-body">
          <div className="chat-sidebar">
            <div className="chat-search">
              <input
                type="text"
                placeholder="Search users to add..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button onClick={searchUsers}>Find</button>
            </div>
            {searchResults.length > 0 && (
              <div className="chat-search-results">
                <h4>Search Results</h4>
                <ul>
                  {searchResults.map((u) => (
                    <li key={u.id}>
                      <span>{u.name} ({u.email})</span>
                      {sentUserIds.includes(u.id) ? (
                        <button className="chat-add-btn sent" disabled>
                          ✓ Sent
                        </button>
                      ) : (
                        <button
                          className={requestingId === u.id ? 'chat-add-btn sending' : 'chat-add-btn'}
                          onClick={() => sendFriendRequest(u.id)}
                          disabled={requestingId === u.id}
                        >
                          {requestingId === u.id ? 'Sending...' : 'Add'}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="chat-section">
              <h4>Friend Requests</h4>
              {requests.length === 0 ? (
                <p className="chat-empty">No pending requests</p>
              ) : (
                <ul className="chat-requests">
                  {requests.map((r) => (
                    <li key={r.id}>
                      <div>
                        <strong>{r.requester_name}</strong>
                        <div className="chat-small">{r.requester_email}</div>
                      </div>
                      <div className="chat-request-actions">
                        <button onClick={() => respondToRequest(r.id, 'accept')}>Accept</button>
                        <button onClick={() => respondToRequest(r.id, 'reject')}>Reject</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="chat-section">
              <h4>Friends</h4>
              {friends.length === 0 ? (
                <p className="chat-empty">No friends yet</p>
              ) : (
                <ul className="chat-friends">
                  {friends.map((f) => (
                    <li
                      key={f.id}
                      className={activeFriend && activeFriend.id === f.id ? 'active' : ''}
                      onClick={() => handleSelectFriend(f)}
                    >
                      <div className="chat-friend-name">{f.friend_name}</div>
                      <div className="chat-small">{f.friend_email}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="chat-main">
            {activeFriend ? (
              <>
                <div className="chat-main-header">
                  <h3>{activeFriend.friend_name}</h3>
                  <span className="chat-small">{activeFriend.friend_email}</span>
                </div>
                <div className="chat-messages">
                  {loadingMessages ? (
                    <p>Loading messages...</p>
                  ) : messages.length === 0 ? (
                    <p className="chat-empty">No messages yet. Say hi!</p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={m.sender_id === activeFriend.friend_id ? 'chat-message incoming' : 'chat-message outgoing'}
                      >
                        <div className="chat-bubble">{m.content}</div>
                        <div className="chat-time">{new Date(m.created_at).toLocaleTimeString()}</div>
                      </div>
                    ))
                  )}
                </div>
                <form className="chat-input" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit">Send</button>
                </form>
              </>
            ) : (
              <div className="chat-empty-main">
                <p>Select a friend from the left to start chatting.</p>
              </div>
            )}
          </div>
        </div>
        {error && <div className="chat-error">{error}</div>}
      </div>
    </div>
  );
}

export default ChatModule;
