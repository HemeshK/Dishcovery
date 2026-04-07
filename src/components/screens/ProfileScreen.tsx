import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Settings,
  Star,
  MapPin,
  Camera,
  Edit,
  Share,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";

import type { Screen } from "../../App";

export interface ProfileScreenProps {
  onNavigate: (screen: Screen) => void;
}

interface UserProfile {
  name: string;
  email: string;
  joinDate: string;
  avatar: string;
  stats: {
    reviews: number;
    followers: number;
    following: number;
  };
}

interface UserReview {
  REVIEW_ID: number;
  RESTAURANT_NAME: string;
  RATING: number;
  REVIEW_TEXT: string;
  CREATED_AT: string;
}

export function ProfileScreen({ onNavigate }: ProfileScreenProps) {
  const [activeTab, setActiveTab] = useState("profile");
  const { theme, setTheme } = useTheme();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userReviews, setUserReviews] = useState<UserReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Fetch real user info
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5001/api/user/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to fetch profile");
          setLoading(false);
          return;
        }

        setUserProfile(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Server error");
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ✅ Fetch user’s reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5001/api/user/reviews", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setUserReviews(data);
      } catch (err) {
        console.error("Error fetching user reviews:", err);
      }
    };

    fetchReviews();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    onNavigate("login");
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;
  if (error) return <div className="p-6 text-center text-red-500">{error}</div>;
  if (!userProfile) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("home")}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-medium">Profile</h1>
          <Button variant="ghost" size="sm" className="p-2">
            {/* <Share className="h-5 w-5" /> */}
          </Button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="text-2xl">
                {userProfile.name?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <Button
              size="sm"
              variant="outline"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full p-0"
            >
              <Camera className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-medium">{userProfile.name}</h2>
              
            </div>
            <p className="text-muted-foreground">{userProfile.email}</p>
            <p className="text-sm text-muted-foreground">
              Joined {userProfile.joinDate}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-3">
          {Object.entries(userProfile.stats).map(([key, value]) => (
            <div className="text-center" key={key}>
              <div className="text-xl font-medium">{value as number}</div>
              <div className="text-sm text-muted-foreground">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </div>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div className="flex gap-2">
          <Badge variant="secondary">Top Reviewer</Badge>
          <Badge variant="secondary">Local Foodie</Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 mx-4 mt-4">
          <TabsTrigger value="profile">Activity</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Activity Tab — User Reviews */}
        <TabsContent value="profile" className="p-4 space-y-4">
          <Card>
            <CardHeader>
              <h3 className="font-medium">Your Recent Reviews</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              {userReviews.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  You haven’t posted any reviews yet.
                </p>
              ) : (
                userReviews.map((review) => (
                  <div
                    key={review.REVIEW_ID}
                    className="p-4 border border-border rounded-lg"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">{review.RESTAURANT_NAME}</h4>
                      <span className="text-sm text-muted-foreground">
                        {new Date(review.CREATED_AT).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < (review.RATING || 0)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {review.REVIEW_TEXT}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="p-4 space-y-4">
          <Card>
            <CardHeader>
              <h3 className="font-medium">Appearance</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Label>Theme</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("light")}
                    className="flex items-center gap-2"
                  >
                    <Sun className="w-4 h-4" /> Light
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("dark")}
                    className="flex items-center gap-2"
                  >
                    <Moon className="w-4 h-4" /> Dark
                  </Button>
                  <Button
                    variant={theme === "system" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme("system")}
                    className="flex items-center gap-2"
                  >
                    <Monitor className="w-4 h-4" /> System
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-medium">Account</h3>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full text-destructive"
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="flex justify-around">
          <Button
            variant="ghost"
            className="flex flex-col gap-1 h-auto py-2 text-muted-foreground"
            onClick={() => onNavigate("home")}
          >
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
            className="flex flex-col gap-1 h-auto py-2"
            onClick={() => onNavigate("profile")}
          >
            <span className="text-lg">👤</span>
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>

      <div className="h-20" />
    </div>
  );
}
