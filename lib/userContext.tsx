/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from './supabaseClient';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  preferredTravel: 'domestic' | 'international';
  country: string;
  mobile: string;
  avatarUrl: string;
  gender: string;
  age: number;
  travelWithStrangers: boolean;
  travelWithOppositeGender: boolean;
  accountType: 'public' | 'private';
  socialLinks: { instagram?: string; twitter?: string; linkedin?: string };
  bio: string;
  travelStyle: 'solo' | 'group' | 'friends' | 'family';
  pacing: 'Chill' | 'Moderate' | 'Chaos Mode';
  interests: string[];
}

export interface FriendRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderUsername: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface FollowerInfo {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
}

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  follows: string[];
  friends: string[];
  followers: FollowerInfo[];
  following: FollowerInfo[];
  incomingRequests: FriendRequest[];
  sentRequests: string[];
  logout: () => Promise<void>;
  followUser: (profileId: string) => Promise<void>;
  unfollowUser: (profileId: string) => Promise<void>;
  sendFriendRequest: (profileId: string) => Promise<void>;
  acceptFriendRequest: (requestId: string) => Promise<void>;
  declineFriendRequest: (requestId: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [follows, setFollows] = useState<string[]>([]);
  const [friends, setFriends] = useState<string[]>([]);
  const [followers, setFollowers] = useState<FollowerInfo[]>([]);
  const [following, setFollowing] = useState<FollowerInfo[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const router = useRouter();

  const fetchUserData = useCallback(async (userId: string) => {
    try {
      // Fetch Profile
      const { data: initialData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      let profileData = initialData;

      if (profileError && profileError.code === 'PGRST116') {
        const { data: { session } } = await supabase.auth.getSession();
        const email = session?.user?.email || '';
        const defaultUsername = email ? email.split('@')[0] + '_' + Math.random().toString(36).substring(2, 6) : 'explorer_' + Math.random().toString(36).substring(2, 6);
        const fullName = session?.user?.user_metadata?.full_name || defaultUsername;

        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            username: defaultUsername,
            full_name: fullName,
            bio: 'Ready to explore!',
            interests: ['Adventure', 'Travel'],
            travel_style: 'solo',
            pacing: 'Moderate',
            preferred_travel: 'international',
            country: 'India',
          })
          .select()
          .single();

        if (!insertError && newProfile) {
          profileData = newProfile;
        }
      }

      if (profileData) {
        setUser({
          id: profileData.id,
          username: profileData.username || '',
          email: '',
          firstName: profileData.first_name || '',
          middleName: profileData.middle_name || '',
          lastName: profileData.last_name || '',
          fullName: profileData.full_name || `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim(),
          preferredTravel: profileData.preferred_travel || 'international',
          country: profileData.country || '',
          mobile: profileData.mobile || '',
          avatarUrl: profileData.avatar_url || '',
          gender: profileData.gender || '',
          age: profileData.age || 18,
          travelWithStrangers: profileData.travel_with_strangers ?? true,
          travelWithOppositeGender: profileData.travel_with_opposite_gender ?? true,
          accountType: profileData.account_type || 'public',
          socialLinks: profileData.social_links || {},
          bio: profileData.bio || '',
          travelStyle: profileData.travel_style || 'solo',
          pacing: profileData.pacing || 'Moderate',
          interests: profileData.interests || [],
        });
      }

      // Fetch who I am following
      const { data: followingData } = await supabase
        .from('follows')
        .select('following_id, profiles!follows_following_id_fkey(id, username, full_name, avatar_url)')
        .eq('follower_id', userId);

      if (followingData) {
        setFollows(followingData.map((f: any) => f.following_id));
        setFollowing(followingData.map((f: any) => ({
          id: f.profiles?.id || f.following_id,
          username: f.profiles?.username || '',
          fullName: f.profiles?.full_name || '',
          avatarUrl: f.profiles?.avatar_url || '',
        })));
      }

      // Fetch my followers
      const { data: followersData } = await supabase
        .from('follows')
        .select('follower_id, profiles!follows_follower_id_fkey(id, username, full_name, avatar_url)')
        .eq('following_id', userId);

      if (followersData) {
        setFollowers(followersData.map((f: any) => ({
          id: f.profiles?.id || f.follower_id,
          username: f.profiles?.username || '',
          fullName: f.profiles?.full_name || '',
          avatarUrl: f.profiles?.avatar_url || '',
        })));
      }

      // Fetch incoming friend requests
      const { data: incomingData } = await supabase
        .from('friend_requests')
        .select('id, sender_id, status, profiles!friend_requests_sender_id_fkey(id, full_name, avatar_url, username)')
        .eq('receiver_id', userId)
        .eq('status', 'pending');

      if (incomingData) {
        setIncomingRequests(incomingData.map((req: any) => {
          const profile = Array.isArray(req.profiles) ? req.profiles[0] : req.profiles;
          return {
            id: req.id,
            senderId: req.sender_id,
            senderName: profile?.full_name || profile?.username || req.sender_id,
            senderAvatar: profile?.avatar_url || '',
            senderUsername: profile?.username || '',
            status: req.status,
          };
        }));
      }

      // Fetch sent requests
      const { data: sentData } = await supabase
        .from('friend_requests')
        .select('receiver_id')
        .eq('sender_id', userId)
        .eq('status', 'pending');

      if (sentData) {
        setSentRequests(sentData.map((r: any) => r.receiver_id));
      }

      // Fetch accepted friends (both directions)
      const { data: acceptedData } = await supabase
        .from('friend_requests')
        .select('sender_id, receiver_id')
        .eq('status', 'accepted')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

      if (acceptedData) {
        const friendIds = acceptedData.map((r: any) =>
          r.sender_id === userId ? r.receiver_id : r.sender_id
        );
        setFriends(friendIds);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await fetchUserData(session.user.id);
    }
  }, [fetchUserData]);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        await fetchUserData(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setFollows([]);
        setFriends([]);
        setFollowers([]);
        setFollowing([]);
        setIncomingRequests([]);
        setSentRequests([]);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const logout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const followUser = async (profileId: string) => {
    if (!user?.id) return;
    const { error } = await supabase
      .from('follows')
      .insert({ follower_id: user.id, following_id: profileId });
    if (!error) {
      setFollows(prev => [...prev, profileId]);
    }
  };

  const unfollowUser = async (profileId: string) => {
    if (!user?.id) return;
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', user.id)
      .eq('following_id', profileId);
    if (!error) {
      setFollows(prev => prev.filter(id => id !== profileId));
    }
  };

  const sendFriendRequest = async (profileId: string) => {
    if (!user?.id) return;
    const { error } = await supabase
      .from('friend_requests')
      .insert({ sender_id: user.id, receiver_id: profileId });
    if (!error) {
      setSentRequests(prev => [...prev, profileId]);
    }
  };

  const acceptFriendRequest = async (requestId: string) => {
    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'accepted' })
      .eq('id', requestId);
    if (!error) {
      const req = incomingRequests.find(r => r.id === requestId);
      if (req) {
        setFriends(prev => [...prev, req.senderId]);
      }
      setIncomingRequests(prev => prev.filter(r => r.id !== requestId));
    }
  };

  const declineFriendRequest = async (requestId: string) => {
    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'declined' })
      .eq('id', requestId);
    if (!error) {
      setIncomingRequests(prev => prev.filter(r => r.id !== requestId));
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        follows,
        friends,
        followers,
        following,
        incomingRequests,
        sentRequests,
        logout,
        followUser,
        unfollowUser,
        sendFriendRequest,
        acceptFriendRequest,
        declineFriendRequest,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
