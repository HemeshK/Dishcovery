import { useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, MapPin, Star, Grid, List } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Slider } from '../ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

import type { Screen } from "../../App";  // adjust path as needed

export interface SearchFilterScreenProps {
  onNavigate: (screen: Screen) => void;
}
export function SearchFilterScreen({ onNavigate }: SearchFilterScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([1, 3]);
  const [distance, setDistance] = useState([5]);
  const [minRating, setMinRating] = useState([3]);

  const cuisineTypes = [
    "Italian", "Japanese", "American", "Mexican", "Chinese", "Indian", "Thai", "French"
  ];

  const mockResults = [
    { 
      id: 1, 
      name: "Sakura Sushi", 
      type: "Japanese", 
      rating: 4.8, 
      reviews: 89,
      price: "$$$", 
      distance: "0.3km",
      description: "Fresh sushi and traditional Japanese dishes",
      image: "https://images.unsplash.com/photo-1717988732486-285ea23a6f88?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXNoaSUyMGphcGFuZXNlJTIwcmVzdGF1cmFudHxlbnwxfHx8fDE3NTczMDI3Mzd8MA&ixlib=rb-4.1.0&q=80&w=1080"
    },
    { 
      id: 2, 
      name: "Bella Italia", 
      type: "Italian", 
      rating: 4.5, 
      reviews: 124,
      price: "$$", 
      distance: "0.8km",
      description: "Authentic Italian cuisine with fresh pasta",
      image: "https://images.unsplash.com/photo-1651978595428-ce1c3b3cc493?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXp6YSUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NTczNDAyNTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
    },
    { 
      id: 3, 
      name: "Green Garden Cafe", 
      type: "Vegetarian", 
      rating: 4.3, 
      reviews: 67,
      price: "$", 
      distance: "1.2km",
      description: "Fresh, healthy vegetarian options",
      image: "https://images.unsplash.com/photo-1560187839-af980ee37cec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXp6YSUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NTczNDAyNTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
    },
    { 
      id: 4, 
      name: "Taco Fiesta", 
      type: "Mexican", 
      rating: 4.2, 
      reviews: 98,
      price: "$", 
      distance: "1.5km",
      description: "Authentic Mexican street food",
      image: "https://images.unsplash.com/photo-1560187839-af980ee37cec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXp6YSUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NTczNDAyNTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
    }
  ];

  const toggleCuisine = (cuisine: string) => {
    setSelectedCuisines(prev => 
      prev.includes(cuisine) 
        ? prev.filter(c => c !== cuisine)
        : [...prev, cuisine]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onNavigate('home')}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search restaurants, cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? "bg-primary text-primary-foreground" : ""}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="m-4 mb-0">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Filters</h3>
              <Button variant="outline" size="sm">Clear All</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Cuisine Types */}
            <div>
              <h4 className="font-medium mb-3">Cuisine Type</h4>
              <div className="grid grid-cols-2 gap-2">
                {cuisineTypes.map((cuisine) => (
                  <div key={cuisine} className="flex items-center space-x-2">
                    <Checkbox 
                      id={cuisine}
                      checked={selectedCuisines.includes(cuisine)}
                      onCheckedChange={() => toggleCuisine(cuisine)}
                    />
                    <label htmlFor={cuisine} className="text-sm">{cuisine}</label>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h4 className="font-medium mb-3">Price Range</h4>
              <div className="space-y-2">
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={3}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>$ (Under $15)</span>
                  <span>$$ ($15-$30)</span>
                  <span>$$$ ($30+)</span>
                </div>
              </div>
            </div>

            {/* Distance */}
            <div>
              <h4 className="font-medium mb-3">Distance: {distance[0]}km</h4>
              <Slider
                value={distance}
                onValueChange={setDistance}
                max={10}
                min={0.5}
                step={0.5}
                className="w-full"
              />
            </div>

            {/* Rating */}
            <div>
              <h4 className="font-medium mb-3">Minimum Rating: {minRating[0]}+ stars</h4>
              <div className="flex gap-1">
                {Array.from({length: 5}, (_, i) => (
                  <button 
                    key={i} 
                    onClick={() => setMinRating([i + 1])}
                    className="p-1"
                  >
                    <Star 
                      className={`w-6 h-6 ${i < minRating[0] ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            <Button className="w-full">Apply Filters</Button>
          </CardContent>
        </Card>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between p-4">
        <div>
          <h2 className="font-medium">Search Results</h2>
          <p className="text-sm text-muted-foreground">{mockResults.length} restaurants found</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Results */}
      <div className="px-4 pb-4">
        {viewMode === "list" ? (
          <div className="space-y-4">
            {mockResults.map((restaurant) => (
              <Card 
                key={restaurant.id} 
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onNavigate('restaurant-details')}
              >
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium truncate">{restaurant.name}</h3>
                          <p className="text-sm text-muted-foreground">{restaurant.description}</p>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{restaurant.rating}</span>
                              <span className="text-xs text-muted-foreground">({restaurant.reviews})</span>
                            </div>
                            <Badge variant="secondary">{restaurant.type}</Badge>
                            <span className="text-xs text-muted-foreground">{restaurant.price}</span>
                            <span className="text-xs text-muted-foreground">• {restaurant.distance}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {mockResults.map((restaurant) => (
              <Card 
                key={restaurant.id} 
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onNavigate('restaurant-details')}
              >
                <div className="aspect-square overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium truncate">{restaurant.name}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{restaurant.rating}</span>
                    <span className="text-xs text-muted-foreground">({restaurant.reviews})</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">{restaurant.type}</Badge>
                    <span className="text-xs text-muted-foreground">{restaurant.price}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{restaurant.distance}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onNavigate('home')}>
            <MapPin className="w-4 h-4 mr-2" />
            Map View
          </Button>
          <Button className="flex-1">
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Refine Search
          </Button>
        </div>
      </div>

      <div className="h-20" />
    </div>
  );
}