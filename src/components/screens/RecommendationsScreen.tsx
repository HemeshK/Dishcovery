import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, Star, Heart, MapPin, TrendingUp, Sparkles, ThumbsUp, ThumbsDown } from "lucide-react";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import type { Screen } from "../../App";

export interface RecommendationsScreenProps {
  onNavigate: (screen: Screen, data?: any) => void;
}

export function RecommendationsScreen({ onNavigate }: RecommendationsScreenProps) {
  const [activeTab, setActiveTab] = useState("foryou");
  const [forYou, setForYou] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [liked, setLiked] = useState<number[]>([]);
  const [disliked, setDisliked] = useState<number[]>([]);

  useEffect(() => {
    const fetchForYou = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/recommendations/foryou");
        setForYou(res.data);
      } catch (err) {
        console.error("Error fetching for-you:", err);
      }
    };

    const fetchTrending = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/recommendations/trending");
        setTrending(res.data);
      } catch (err) {
        console.error("Error fetching trending:", err);
      }
    };

    fetchForYou();
    fetchTrending();
  }, []);

  const handleFeedback = (id: number, type: "like" | "dislike") => {
    if (type === "like") {
      setLiked((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
      setDisliked((prev) => prev.filter((i) => i !== id));
    } else {
      setDisliked((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
      setLiked((prev) => prev.filter((i) => i !== id));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" size="sm" onClick={() => onNavigate("home")} className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-medium">Recommendations</h1>
          <Button variant="ghost" size="sm" className="p-2" onClick={() => onNavigate("profile")}>
            ⚙️
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 mx-4 mt-4">
          <TabsTrigger value="foryou">For You</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
        </TabsList>

        {/* For You Tab */}
        <TabsContent value="foryou" className="p-4 space-y-4">
          {forYou.map((r) => (
            <Card key={r.RESTAURANT_ID} className="overflow-hidden hover:bg-muted/30 transition-colors">
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={r.IMAGE_URL || "https://via.placeholder.com/400x200?text=No+Image"}
                  alt={r.NAME}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 text-white">
                  <h3 className="text-xl font-medium">{r.NAME}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{r.RATING}</span>
                    <span className="text-white/80">({r.TOTAL_REVIEWS})</span>
                    <Badge variant="outline" className="border-white/60 text-white">
                      {r.CUISINE_TYPE}
                    </Badge>
                  </div>
                </div>
              </div>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{r.ABOUT_RESTAURANT}</p>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{r.DISTANCE_KM ? `${r.DISTANCE_KM} km away` : "Nearby"}</span>
                </div>

                <div className="flex gap-2 mt-3">
                  <Button
                    className="flex-1"
                    onClick={() =>
                      onNavigate("restaurant-details", {
                        restaurantId: r.RESTAURANT_ID,
                      })
                    }
                  >
                    View Details
                  </Button>
                  {/* <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFeedback(r.RESTAURANT_ID, "like")}
                    className={liked.includes(r.RESTAURANT_ID) ? "bg-green-100 border-green-300" : ""}
                  >
                    <ThumbsUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFeedback(r.RESTAURANT_ID, "dislike")}
                    className={disliked.includes(r.RESTAURANT_ID) ? "bg-red-100 border-red-300" : ""}
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </Button> */}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Trending Tab */}
        <TabsContent value="trending" className="p-4 space-y-4">
          {trending.map((r) => (
            <Card
              key={r.RESTAURANT_ID}
              className="cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() =>
                onNavigate("restaurant-details", {
                  restaurantId: r.RESTAURANT_ID,
                })
              }
            >
              <CardContent className="p-4 flex gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                  <ImageWithFallback
                    src={r.IMAGE_URL || "https://via.placeholder.com/400x200?text=No+Image"}
                    alt={r.NAME}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{r.NAME}</h3>
                  <Badge variant="secondary">{r.CUISINE_TYPE}</Badge>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{r.RATING}</span>
                    <span className="text-muted-foreground text-sm">
                      ({r.TOTAL_REVIEWS} reviews)
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      
    </div>
  );
}
