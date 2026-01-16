import { Stack } from "expo-router";
import { useLocalSearchParams } from "expo-router/build/hooks";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { capitalizeFirstLetter } from "./common/utils";
import {
  Pokemon,
  PokemonForm,
  PokemonStat,
  PokemonType,
} from "./types/pokemon";

const POKEMON_TYPE_COLORS: Record<string, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

const TYPE_WEAKNESSES: Record<string, string[]> = {
  normal: ["fighting"],
  fire: ["water", "ground", "rock"],
  water: ["electric", "grass"],
  electric: ["ground"],
  grass: ["fire", "ice", "poison", "flying", "bug"],
  ice: ["fire", "fighting", "rock", "steel"],
  fighting: ["flying", "psychic", "fairy"],
  poison: ["ground", "psychic"],
  ground: ["water", "grass", "ice"],
  flying: ["electric", "ice", "rock"],
  psychic: ["bug", "ghost", "dark"],
  bug: ["fire", "flying", "rock"],
  rock: ["water", "grass", "fighting", "ground", "steel"],
  ghost: ["ghost", "dark"],
  dragon: ["ice", "dragon", "fairy"],
  dark: ["fighting", "bug", "fairy"],
  steel: ["fire", "fighting", "ground"],
  fairy: ["poison", "steel"],
};

type TabType = "Forms" | "Detail" | "Types" | "Stats" | "Weaknesses";

const TAB_LABELS: Record<TabType, string> = {
  Forms: "Forms",
  Detail: "Detalle",
  Types: "Tipos",
  Stats: "Stats",
  Weaknesses: "Debilidades",
};

export default function Details() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("Forms");
  const [loading, setLoading] = useState(true);
  const [showBackImage, setShowBackImage] = useState(false);

  const { name } = useLocalSearchParams();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function fetchPokemon() {
      try {
        setLoading(true);
        // Fetch Pokemon data
        const pokemonResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${name}`,
          { signal }
        );
        const pokemonData = await pokemonResponse.json();

        // Fetch species data for description
        const speciesResponse = await fetch(pokemonData.species.url, {
          signal,
        });
        const speciesData = await speciesResponse.json();

        // Get English description
        const description =
          speciesData.flavor_text_entries?.find(
            (entry: any) => entry.language.name === "en"
          )?.flavor_text || "";

        // Get forms
        const forms: PokemonForm[] = [];
        if (pokemonData.sprites.front_default) {
          forms.push({
            name: pokemonData.name,
            image: pokemonData.sprites.front_default,
            isDefault: true,
          });
        }
        if (pokemonData.sprites.other?.["official-artwork"]?.front_default) {
          forms.push({
            name: pokemonData.name,
            image: pokemonData.sprites.other["official-artwork"].front_default,
            isDefault: false,
          });
        }

        // Get stats
        const stats: PokemonStat[] = pokemonData.stats.map((stat: any) => ({
          name: stat.stat.name.replace("-", " "),
          value: stat.base_stat,
        }));

        // Get abilities
        const abilities = pokemonData.abilities.map(
          (ability: any) => ability.ability.name
        );

        setPokemon({
          id: pokemonData.id,
          name: pokemonData.name,
          image:
            pokemonData.sprites.other?.["official-artwork"]?.front_default ||
            pokemonData.sprites.front_default,
          imageBack: pokemonData.sprites.back_default,
          types: pokemonData.types.map((type: PokemonType) => type.type.name),
          stats,
          forms,
          description: description.replace(/\f/g, " ").replace(/\n/g, " "),
          height: pokemonData.height,
          weight: pokemonData.weight,
          abilities,
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    if (!name) return;

    fetchPokemon();

    return () => {
      controller.abort();
    };
  }, [name]);

  if (!pokemon || loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  const primaryType = pokemon.types?.[0] || "normal";
  const backgroundColor =
    POKEMON_TYPE_COLORS[primaryType] || POKEMON_TYPE_COLORS.normal;
  const lightBackgroundColor = backgroundColor + "40"; // Add transparency

  const formatId = (id: number) => {
    return String(id).padStart(3, "0");
  };

  const tabs: TabType[] = ["Forms", "Detail", "Types", "Stats", "Weaknesses"];

  const renderTabContent = () => {
    switch (activeTab) {
      case "Forms":
        const formsToShow = [];

        // Add front image if available
        if (pokemon.image) {
          formsToShow.push({
            image: pokemon.image,
            isBack: false,
          });
        }

        // Add back image if available
        if (pokemon.imageBack) {
          formsToShow.push({
            image: pokemon.imageBack,
            isBack: true,
          });
        }

        // Add other forms
        pokemon.forms?.forEach((form) => {
          if (
            form.image &&
            form.image !== pokemon.image &&
            form.image !== pokemon.imageBack
          ) {
            formsToShow.push({
              image: form.image,
              isBack: false,
            });
          }
        });

        return (
          <View style={styles.formsContainer}>
            {formsToShow.map((form, index) => {
              const isActive = form.isBack ? showBackImage : !showBackImage;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.formThumbnail,
                    isActive && styles.formThumbnailActive,
                  ]}
                  onPress={() => {
                    if (form.isBack !== undefined) {
                      setShowBackImage(form.isBack);
                    }
                  }}
                >
                  {form.image && (
                    <Image
                      source={{ uri: form.image }}
                      style={styles.formThumbnailImage}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        );
      case "Detail":
        return (
          <View style={styles.detailContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Height:</Text>
              <Text style={styles.detailValue}>
                {(pokemon.height || 0) / 10}m
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Weight:</Text>
              <Text style={styles.detailValue}>
                {(pokemon.weight || 0) / 10}kg
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Abilities:</Text>
              <Text style={styles.detailValue}>
                {pokemon.abilities
                  ?.map((a) => capitalizeFirstLetter(a))
                  .join(", ")}
              </Text>
            </View>
          </View>
        );
      case "Types":
        return (
          <View style={styles.typesContainer}>
            {pokemon.types?.map((type, index) => (
              <View
                key={index}
                style={[
                  styles.typeBadge,
                  { backgroundColor: POKEMON_TYPE_COLORS[type] || "#A8A878" },
                ]}
              >
                <Text style={styles.typeBadgeText}>
                  {capitalizeFirstLetter(type)}
                </Text>
              </View>
            ))}
          </View>
        );
      case "Stats":
        return (
          <View style={styles.statsContainer}>
            {pokemon.stats?.map((stat, index) => (
              <View key={index} style={styles.statRow}>
                <Text style={styles.statLabel}>
                  {capitalizeFirstLetter(stat.name)}:
                </Text>
                <View style={styles.statBarContainer}>
                  <View
                    style={[
                      styles.statBar,
                      {
                        width: `${Math.min((stat.value / 255) * 100, 100)}%`,
                        backgroundColor,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
              </View>
            ))}
          </View>
        );
      case "Weaknesses":
        const weaknesses =
          pokemon.types
            ?.flatMap((type) => TYPE_WEAKNESSES[type] || [])
            .filter(
              (value, index, self) =>
                self.filter((v) => v === value).length === 1
            ) || [];
        return (
          <View style={styles.weaknessesContainer}>
            {weaknesses.map((weakness, index) => (
              <View
                key={index}
                style={[
                  styles.weaknessBadge,
                  {
                    backgroundColor: POKEMON_TYPE_COLORS[weakness] || "#A8A878",
                  },
                ]}
              >
                <Text style={styles.weaknessBadgeText}>
                  {capitalizeFirstLetter(weakness)}
                </Text>
              </View>
            ))}
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: capitalizeFirstLetter(pokemon.name),
          headerStyle: {
            backgroundColor: "#f5f5f5",
          },
        }}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          {/* Pokemon Number */}
          <Text style={styles.pokemonNumber}>{formatId(pokemon.id)}</Text>

          {/* Pokemon Image */}
          <View
            style={[
              styles.imageContainer,
              { backgroundColor: lightBackgroundColor },
            ]}
          >
            {(showBackImage ? pokemon.imageBack : pokemon.image) && (
              <Image
                source={{
                  uri: showBackImage
                    ? pokemon.imageBack || pokemon.image
                    : pokemon.image || pokemon.imageBack,
                }}
                style={styles.pokemonImage}
                resizeMode="contain"
              />
            )}
          </View>

          {/* Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, activeTab === tab && styles.tabActive]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === tab && styles.tabTextActive,
                    ]}
                  >
                    {TAB_LABELS[tab]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Tab Content */}
          <View style={styles.tabContent}>{renderTabContent()}</View>

          {/* Description */}
          {pokemon.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>
                {pokemon.name.includes("mega")
                  ? "Mega Evolution"
                  : "Description"}
              </Text>
              <Text style={styles.descriptionText}>{pokemon.description}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8E8E8",
  },
  scrollContent: {
    flexGrow: 1,
    minHeight: height,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    flex: 1,
    width: "100%",
    minHeight: height - 100,
    backgroundColor: "#FFFFFF",
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  pokemonNumber: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#333",
  },
  imageContainer: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 250,
  },
  pokemonImage: {
    width: width * 0.6,
    height: width * 0.6,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: "#007AFF",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#007AFF",
    fontWeight: "bold",
  },
  tabContent: {
    minHeight: 100,
    marginBottom: 20,
  },
  formsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  formThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#E0E0E0",
    overflow: "hidden",
    backgroundColor: "#F5F5F5",
  },
  formThumbnailActive: {
    borderColor: "#007AFF",
    borderWidth: 3,
  },
  formThumbnailImage: {
    width: "100%",
    height: "100%",
  },
  detailContainer: {
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  detailValue: {
    fontSize: 16,
    color: "#666",
  },
  typesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  typeBadgeText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  statsContainer: {
    gap: 12,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    width: 100,
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
  },
  statBar: {
    height: "100%",
    borderRadius: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    width: 40,
    textAlign: "right",
  },
  weaknessesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  weaknessBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  weaknessBadgeText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  descriptionContainer: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#666",
  },
});
