import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Star,
  Heart,
  Share,
  Phone,
  MapPin,
  Clock,
  Navigation,
  Camera,
  ThumbsUp,
  Flag,
} from "lucide-react";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import type { Screen } from "../../App";
import { Textarea } from "../ui/textarea";

export interface RestaurantDetailsScreenProps {
  onNavigate: (screen: Screen) => void;
  restaurantId?: number;
}

export function RestaurantDetailsScreen({
  onNavigate,
  restaurantId=1,
}: RestaurantDetailsScreenProps) {
  const [restaurantData, setRestaurantData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
const [reviewText, setReviewText] = useState("");
const [submitting, setSubmitting] = useState(false);
const [userRating, setUserRating]=useState(0);
  const [userId, setUserId] = useState<number | null>(null);
  const [isFavourite, setIsFavourite] = useState(false);

const token = localStorage.getItem("token");
  const axiosConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5001/api/restaurants/${restaurantId}`
        );
        setRestaurantData(response.data);
      } catch (error) {
        console.error("Error fetching restaurant details:", error);
      }
    };

    fetchRestaurant();
  }, [restaurantId]);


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

  

  if (!restaurantData) {
    return (
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Loading restaurant details...
      </div>
    );
  }

  // Extract parts from the API response
  const restaurant = restaurantData.restaurant;
  console.log(restaurant);
  const photos = restaurantData.photos || [];
  const reviews = restaurantData.reviews || [];

  const priceIcons = "₹".repeat(Number(restaurant.PRICE_LEVEL) || 1);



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
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="p-2">
              <Heart className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2">
              <Share className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Restaurant Image */}
      <div className="relative h-64 overflow-hidden">
        <ImageWithFallback
          src={
            photos.length > 0
              ? photos[0].PHOTO_URL
              : "https://via.placeholder.com/400x200?text=No+Image"
          }
          alt={restaurant.NAME}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-3xl font-medium">{restaurant.NAME}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            <span className="text-lg font-medium">{restaurant.RATING}</span>
            <span className="text-white/80">
              ({restaurant.TOTAL_REVIEWS} reviews)
            </span>
            <span className="text-white/80">• {priceIcons}</span>
            <Badge variant="secondary" className="ml-2">
              {restaurant.CUISINE_TYPE}
            </Badge>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-border">
        <div className="grid grid-cols-2 gap-3">
          <Button className="flex-1">
            <Navigation className="w-4 h-4 mr-2" />
            Directions
          </Button>
          <Button variant="outline" className="flex-1">
            <Phone className="w-4 h-4 mr-2" />
            Call
          </Button>
       

        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-muted/50">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="p-4 space-y-6">
          <Card>
            <CardHeader>
              <h3 className="font-medium">About</h3>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {restaurant.ABOUT_RESTAURANT}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-medium">Information</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <p>{restaurant.ADDRESS}</p>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <p>{restaurant.PHONE_NUMBER}</p>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <p>
                  {restaurant.OPEN_HOURS} – {restaurant.CLOSE_HOURS}
                </p>
              </div>
            </CardContent>
          </Card>
          {/* write review */}
          <Card>
  <CardHeader>
    <h3 className="font-medium">Write a Review</h3>
  </CardHeader>
  <CardContent className="space-y-4">
    {/* Rating Section */}
    <div>
      <label className="block font-medium mb-2">Your Rating</label>
      <div className="flex gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <button
            key={i}
            onClick={() => setUserRating(i + 1)}
            className="text-2xl hover:scale-110 transition-transform"
          >
            {i < userRating ? (
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            ) : (
              <Star className="w-6 h-6 text-muted-foreground" />
            )}
          </button>
        ))}
      </div>
    </div>

    {/* Review Textarea */}
    <div>
      <label className="block font-medium mb-2">Your Review</label>
      <Textarea
        placeholder="Share your experience..."
        className="min-h-[100px]"
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
      />
    </div>

    {/* Add Photos Button (future use) */}
    {/* <div>
      <Button variant="outline" size="sm">
        <Camera className="w-4 h-4 mr-2" />
        Add Photos
      </Button>
    </div> */}

    {/* Submit Button */}
    <Button
      className="w-full"
      disabled={submitting || !userRating || !reviewText}
      onClick={async () => {
        try {
          setSubmitting(true);
          await axios.post("http://localhost:5001/api/reviews", {
            restaurant_id: restaurant.RESTAURANT_ID,
            user_id: userId, // TODO: replace with logged-in user ID
            rating: userRating,
            review_text: reviewText,
          },
          {
            headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`, // or sessionStorage
            }
          }
        );
          alert("✅ Review submitted successfully!");
          setReviewText("");
          setUserRating(0);

          // Refresh restaurant data (to show updated reviews)
          const updated = await axios.get(
            `http://localhost:5001/api/restaurants/${restaurantId}`
          );
          setRestaurantData(updated.data);
        } catch (err) {
          console.error("Error submitting review:", err);
          alert("❌ Failed to submit review");
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {submitting ? "Submitting..." : "Submit Review"}
    </Button>
  </CardContent>
</Card>

        </TabsContent>

        {/* Reviews */}
       <TabsContent value="reviews" className="p-4 space-y-4">
  {reviews.length === 0 ? (
    <p className="text-center text-muted-foreground">No reviews yet.</p>
  ) : (
    reviews.map((review: any, i: number) => (
      <Card key={i}>
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Avatar>
              <AvatarFallback>{review.REVIEWER?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-medium">{review.REVIEWER || "Anonymous"}</p>
                <span className="text-sm text-muted-foreground">
                  {new Date(review.CREATED_AT).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* ⭐ Rating Stars */}
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < (review.RATING || 0)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>

              <p className="mt-3 text-muted-foreground">
                {review.REVIEW_TEXT}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    ))
  )}
</TabsContent>


        {/* Photos */}
        <TabsContent value="photos" className="p-4">
          <Card>
            <CardContent className="p-6">
              {photos.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  No photos yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {photos.map((photo: any, i: number) => (
                    <div
                      key={i}
                      className="aspect-square bg-muted rounded-lg overflow-hidden"
                    >
                      <ImageWithFallback
                        src={photo.PHOTO_URL}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
