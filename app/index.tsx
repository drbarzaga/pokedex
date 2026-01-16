import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import PokemonCard from "./components/PokemonCard";
import { Pokemon, PokemonApiResult, PokemonType } from "./types/pokemon";

export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);

  useEffect(() => {
    async function fetchPokemons() {
      const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon?limit=20"
      );
      const data = await response.json();

      // Get the detailed information for each pokemon
      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon: PokemonApiResult) => {
          const response = await fetch(pokemon.url);
          const data = await response.json();

          return {
            id: data.id,
            name: data.name,
            image: data.sprites.front_default,
            imageBack: data.sprites.back_default,
            types: data.types.map((type: PokemonType) => type.type.name),
          };
        })
      );

      setPokemons(detailedPokemons);
    }

    fetchPokemons();
  }, []);

  return (
    <ScrollView style={{ flex: 1 }}>
      {Array.from({ length: Math.ceil(pokemons.length / 2) }).map(
        (_, rowIdx) => {
          const firstIdx = rowIdx * 2;
          const secondIdx = firstIdx + 1;
          const firstPokemon = pokemons[firstIdx];
          const secondPokemon = pokemons[secondIdx];
          return (
            <View
              key={rowIdx}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              {firstPokemon && <PokemonCard pokemon={firstPokemon} />}
              {secondPokemon && (
                <PokemonCard pokemon={secondPokemon} marginLeft={5} />
              )}
            </View>
          );
        }
      )}
    </ScrollView>
  );
}
