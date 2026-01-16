import { Link } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import { capitalizeFirstLetter } from "../common/utils";
import { Pokemon } from "../types/pokemon";

const POKEMON_IMG_SIZE = 150;

const POKEMON_TYPE_COLORS = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
};

type PokemonCardProps = {
  pokemon: Pokemon;
  flex?: number;
  marginRight?: number;
  marginLeft?: number;
};

export default function PokemonCard({
  pokemon,
  flex = 1,
  marginRight,
  marginLeft,
}: PokemonCardProps) {
  const backgroundColor =
    POKEMON_TYPE_COLORS[
      pokemon.types?.[0] as unknown as keyof typeof POKEMON_TYPE_COLORS
    ] || POKEMON_TYPE_COLORS.normal;

  return (
    <Link
      href={{ pathname: "/details", params: { name: pokemon.name } }}
      style={[
        styles.container,
        {
          flex,
          backgroundColor,
          marginRight,
          marginLeft,
        },
      ]}
    >
      <View>
        <Text style={styles.pokemonName}>
          {capitalizeFirstLetter(pokemon.name)}
        </Text>
        <Text style={styles.pokemonTypes}>{pokemon.types?.join(", ")}</Text>
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Image source={{ uri: pokemon.image }} style={styles.pokemonImage} />
        </View>
      </View>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    borderRadius: 10,
    margin: 10,
  },
  pokemonImage: {
    width: POKEMON_IMG_SIZE,
    height: POKEMON_IMG_SIZE,
  },
  pokemonName: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  pokemonTypes: {
    fontSize: 16,
    textAlign: "center",
  },
});
