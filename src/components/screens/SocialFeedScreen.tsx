import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share,
  MapPin,
  Star,
  MoreVertical,
} from "lucide-react";

import { ImageWithFallback } from "../figma/ImageWithFallback";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

import type { Screen } from "../../App";

export interface SocialFeedScreenProps {
  onNavigate: (screen: Screen, data?: any) => void;
}

export function SocialFeedScreen({ onNavigate }: SocialFeedScreenProps) {
  const [activeTab, setActiveTab] = useState("feed");
  const [feedPosts, setFeedPosts] = useState<any[]>([]);
  const [following, setFollowing] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [likedPosts, setLikedPosts] = useState<number[]>([]);

  const token = localStorage.getItem("token");
  const axiosConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

  // ✅ Get logged-in user
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/auth/me", axiosConfig);
        setUserId(res.data.USER_ID || res.data.user_id);
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    fetchMe();
  }, []);

  // ✅ Fetch Feed (reviews from followed users)
  useEffect(() => {
    if (!userId) return;
    const fetchFeed = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/social/feed/${userId}`, axiosConfig);
        setFeedPosts(res.data || []);
      } catch (err) {
        console.error("Error fetching feed:", err);
      }
    };
    fetchFeed();
  }, [userId]);

  // ✅ Fetch Following list
  useEffect(() => {
    if (!userId) return;
    const fetchFollowing = async () => {
      try {
        const res = await axios.get(`http://localhost:5001/api/social/following/${userId}`, axiosConfig);
        setFollowing(res.data || []);
      } catch (err) {
        console.error("Error fetching following list:", err);
      }
    };
    fetchFollowing();
  }, [userId]);

  // ✅ Search users
  const handleSearch = async () => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await axios.get(
        `http://localhost:5001/api/social/search?q=${encodeURIComponent(query.trim())}`,
        axiosConfig
      );
      setSearchResults(res.data || []);
    } catch (err) {
      console.error("Error searching users:", err);
      setSearchResults([]);
    }
  };

  // ✅ Follow a user
  const handleFollow = async (targetId: number, name: string) => {
    if (!userId) return;
    try {
      await axios.post(
        "http://localhost:5001/api/social/follow",
        { follower_id: userId, following_id: targetId },
        axiosConfig
      );
      setFollowing((prev) => [...prev, { USER_ID: targetId, NAME: name }]);
    } catch (err) {
      console.error("Error following:", err);
    }
  };

  // ✅ Unfollow a user
  const handleUnfollow = async (targetId: number) => {
    if (!userId) return;
    try {
      await axios.delete("http://localhost:5001/api/social/unfollow", {
        ...axiosConfig,
        data: { follower_id: userId, following_id: targetId },
      });
      setFollowing((prev) => prev.filter((u) => u.USER_ID !== targetId));
    } catch (err) {
      console.error("Error unfollowing:", err);
    }
  };

const handleToggleLike = async (reviewId: number) => {
  const isLiked = likedPosts.includes(reviewId);
  try {
    const res = await axios.post(
      `http://localhost:5001/api/reviews/${reviewId}/toggle-like`,
      { isLiked }
    );

    // Update local like count and UI state
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.REVIEW_ID === reviewId ? { ...p, likes: res.data.likes } : p
      )
    );

    // Toggle liked state
    setLikedPosts((prev) =>
      isLiked ? prev.filter((id) => id !== reviewId) : [...prev, reviewId]
    );
  } catch (err) {
    console.error("Error toggling like:", err);
  }
};

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" onClick={() => onNavigate("home")} className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-medium">Social</h1>
          <Button variant="ghost" className="p-2">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Keep your original tab design */}
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 mx-4 mt-4">
          <TabsTrigger value="feed">Feed</TabsTrigger>
          <TabsTrigger value="following">Following</TabsTrigger>
        </TabsList>

        {/* FEED TAB */}
        <TabsContent value="feed" className="p-4 space-y-4">
          {feedPosts.length === 0 ? (
    <p className="text-center text-muted-foreground">
      No posts yet. Follow users to see their reviews!
    </p>
  ) : (
    feedPosts.map((post, index) => (
      <Card key={index}>
        <CardContent className="p-0">
          {/* Post Header */}
          <div className="p-4 pb-3 flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{post.REVIEWER_NAME?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{post.REVIEWER_NAME}</p>
              <p className="text-sm text-muted-foreground">
                reviewed{" "}
                <span className="text-primary">{post.RESTAURANT_NAME}</span>
              </p>
            </div>
          </div>

          {/* Post Content (No image) */}
          <div className="p-4">
            <div className="flex items-center gap-1 mb-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < (post.RATING || 0)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-muted-foreground"
                  }`}
                />
              ))}
              <Badge variant="secondary" className="ml-2">
                {post.CUISINE_TYPE}
              </Badge>
            </div>

            <p className="text-muted-foreground">{post.REVIEW_TEXT}</p>

            {/* Action Buttons */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
              <div className="flex items-center gap-4">
                <Button
  variant="ghost"
  size="sm"
  onClick={() => handleToggleLike(post.REVIEW_ID)}
  className={`p-2 flex items-center gap-1 ${
    likedPosts.includes(post.REVIEW_ID) ? "text-red-500" : ""
  }`}
>
  <Heart
    className={`h-4 w-4 ${
      likedPosts.includes(post.REVIEW_ID) ? "fill-current" : ""
    }`}
  />
  <span>{post.likes ?? 0}</span>
</Button>

                <Button variant="ghost" size="sm" className="p-2">
                  <Share className="h-4 w-4" />
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  onNavigate("restaurant-details", {
                    restaurantId: post.RESTAURANT_ID,
                  })
                }
              >
                <MapPin className="h-4 w-4 mr-1" />
                View
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ))
  )}
        </TabsContent>

        {/* FOLLOWING TAB */}
        <TabsContent value="following" className="p-4 space-y-4">
          <Card>
            <CardContent className="p-6 space-y-3">
              <input
                type="text"
                placeholder="Search users..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full p-2 border rounded-md"
              />
              <Button onClick={handleSearch} className="w-full">
                Search
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-medium mt-4 mb-2">Following</h3>

              {following.length === 0 ? (
                <p className="text-muted-foreground">
                  You’re not following anyone yet.
                </p>
              ) : (
                following.map((user, i) => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{user.NAME?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <p>{user.NAME}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUnfollow(user.USER_ID)}
                    >
                      Unfollow
                    </Button>
                  </div>
                ))
              )}

              {searchResults.length > 0 && (
                <>
                  <h3 className="font-medium mt-6">Search Results</h3>
                  {searchResults.map((user, i) => (
  <div key={i} className="flex items-center justify-between py-2">
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>{user.NAME?.[0]}</AvatarFallback>
      </Avatar>
      <p>{user.NAME}</p>
    </div>

    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await axios.post(`http://localhost:5001/api/social/follow`, {
            follower_id: userId, // ✅ use logged-in user ID here
            following_id: user.USER_ID,
          });

          // ✅ Add user to following list only if not already there
          setFollowing((prev) => {
            const alreadyFollowing = prev.some(
              (u) => u.USER_ID === user.USER_ID
            );
            if (alreadyFollowing) return prev;
            return [...prev, user];
          });

          // ✅ Clear the search results after successful follow
          setSearchResults([]);
          setQuery("");
        } catch (err) {
          console.error("Error following user:", err);
        }
      }}
    >
      Follow
    </Button>
  </div>
))}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <div className="h-20" />
      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="flex justify-around">
          <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2">
            <MapPin className="h-5 w-5" />
            <span className="text-xs">Map</span>
          </Button>
          <Button
            variant="ghost"
            className="flex flex-col gap-1 h-auto py-2 text-muted-foreground"
            onClick={() => onNavigate("social")}
          >
            <span className="text-lg">👥</span>
            <span className="text-xs">Social</span>
          </Button>
          <Button
            variant="ghost"
            className="flex flex-col gap-1 h-auto py-2 text-muted-foreground"
            onClick={() => onNavigate("recommendations")}
          >
            <Star className="h-5 w-5" />
            <span className="text-xs">For You</span>
          </Button>
          <Button
            variant="ghost"
            className="flex flex-col gap-1 h-auto py-2 text-muted-foreground"
            onClick={() => onNavigate("profile")}
          >
            <span className="text-lg">👤</span>
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

