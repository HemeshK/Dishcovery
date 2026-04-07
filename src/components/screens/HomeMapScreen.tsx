import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Navigation,
  Star,
  Filter,
  Heart,
  Phone,
  Clock,
} from "lucide-react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import type { Screen } from "../../App";

export interface HomeMapScreenProps {
  onNavigate: (screen: Screen, data?: any) => void;
}

const mapContainerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = { lat: 13.3409, lng: 74.7421 }; // center on Udupi

export function HomeMapScreen({ onNavigate }: HomeMapScreenProps) {
  const [selectedRestaurant, setSelectedRestaurant] = useState<any>(null);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [error, setError] = useState("");

  // Load Google Maps
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  // Fetch restaurants from DB (via backend)
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/restaurants");
        const data = await res.json();
            console.log("Fetched restaurants:", data); // 👈 Add this

        if (!res.ok) throw new Error(data.error || "Failed to load restaurants");
        setRestaurants(data);
      } catch (err: any) {
        console.error(err);
        setError("Unable to load restaurants");
      }
    };

    fetchRestaurants();
  }, []);

  if (loadError) return <div className="p-4 text-red-500">Map failed to load</div>;
  if (!isLoaded) return <div className="p-4 text-center">Loading map...</div>;

  return (
    <div className="h-screen bg-background text-foreground relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-medium">Dishcovery</h1>
          <div className="flex items-center gap-3">
            {/* <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("search")}
              className="bg-muted/50"
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button> */}
            {/* <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("profile")}
            >
              <Filter className="h-4 w-4" />
            </Button> */}
          </div>
        </div>
      </div>

      {/* Google Map */}
      <div className="absolute inset-0 z-10">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={defaultCenter}
          zoom={14}
          options={{
            disableDefaultUI: true,
            zoomControl: false,
            styles: [
              {
                featureType: "poi.business",
                stylers: [{ visibility: "off" }],
              },
            ],
          }}
        >
        {restaurants.map((r) => {
  const lat = parseFloat(r.LATITUDE ?? r.latitude);
  const lng = parseFloat(r.LONGITUDE ?? r.longitude);


  if (isNaN(lat) || isNaN(lng)) return null; // skip invalid entries

  return (
    <Marker
      key={r.RESTAURANT_ID ?? r.restaurant_id}
      position={{ lat, lng }}
      title={`${r.name} (${r.rating}⭐)`}
      onClick={() => setSelectedRestaurant(r)}
    />
  );
})}
        </GoogleMap>
      </div>

      {/* Restaurant Drawer (unchanged) */}
      {selectedRestaurant && (
        <div className="absolute inset-0 z-40 flex items-end">
          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setSelectedRestaurant(null)}
          />
          <Card className="relative w-full rounded-t-2xl border-t shadow-2xl max-h-[70vh] overflow-hidden">
            <div className="relative h-48 overflow-hidden">
              <ImageWithFallback
                src={selectedRestaurant.image_url ||"https://via.placeholder.com/400x200?text=No+Image"}
                alt={selectedRestaurant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

              <Button
                onClick={
                  () => setSelectedRestaurant(null)
                }
                variant="outline"
                size="sm"
                className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm"
              >
                ✕
              </Button>

              <div className="absolute top-4 left-4 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-background/80 backdrop-blur-sm"
                >
                  <Heart className="w-4 h-4" />
                </Button>
              </div>

              <div className="absolute bottom-4 left-4 text-white">
                <h2 className="text-2xl font-medium">
                  {selectedRestaurant.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{selectedRestaurant.avg_rating}</span>
                  <span className="text-white/80">
                    ({selectedRestaurant.total_reviews} reviews)
                  </span>
                  <span className="text-white/80">
                  {"• " + "₹".repeat(selectedRestaurant.price_level ?? 1)}
                 </span>
                  <Badge variant="secondary" className="ml-2">
                    {selectedRestaurant.cusine_type}
                  </Badge>
                </div>
              </div>
            </div>

            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-medium mb-2">About</h3>
                <p className="text-muted-foreground text-sm">
                  {selectedRestaurant.about_restaurant}
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-3">Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{selectedRestaurant.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm">{selectedRestaurant.phone_number}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm">
                      {selectedRestaurant.open_hours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
  className="flex-1"
  onClick={() =>
    onNavigate("restaurant-details", {
      restaurantId: selectedRestaurant.restaurant_id,
    })
  }
>
  <Navigation className="w-4 h-4 mr-2" />
  View Details
</Button>
                <Button variant="outline" className="flex-1">
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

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
