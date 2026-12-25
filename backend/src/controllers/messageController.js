const supabase = require('../config/supabase');

const getConversationId = (id1, id2) => [id1, id2].sort().join('-');

exports.getConversations = async (req, res) => {
  try {
    const { data: conversations, error } = await supabase
      .from('conversations')
      .select('*, users:participant_ids(name, avatar, role)')
      .filter('participant_ids', 'cs', `["${req.user.id}"]`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = getConversationId(req.user.id, userId);

    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*, users:sender_id(name, avatar)')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (messagesError) throw messagesError;

    // Mark messages as read
    await supabase
      .from('messages')
      .update({ read: true })
      .eq('conversation_id', conversationId)
      .eq('receiver_id', req.user.id)
      .eq('read', false);

    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const conversationId = getConversationId(req.user.id, receiverId);

    // Create message
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert([{
        sender_id: req.user.id,
        receiver_id: receiverId,
        content,
        conversation_id: conversationId
      }])
      .select('*, users:sender_id(name, avatar)')
      .single();

    if (messageError) throw messageError;

    // Upsert conversation
    const participantIds = [req.user.id, receiverId].sort();
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .filter('participant_ids', 'cs', `{${participantIds.join(',')}}`)
      .single();

    if (!conversation) {
      await supabase
        .from('conversations')
        .insert([{
          participant_ids: participantIds,
          last_message: content,
          last_message_at: new Date().toISOString()
        }]);
    } else {
      await supabase
        .from('conversations')
        .update({
          last_message: content,
          last_message_at: new Date().toISOString()
        })
        .eq('id', conversation.id);
    }

    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, name, avatar, role, business_name')
      .neq('id', req.user.id)
      .eq('is_active', true)
      .limit(50);

    if (error) throw error;

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
