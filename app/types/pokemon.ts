export type Pokemon = {
  id: number;
  name: string;
  image?: string;
  imageBack?: string;
  types?: string[];
  stats?: PokemonStat[];
  forms?: PokemonForm[];
  description?: string;
  height?: number;
  weight?: number;
  abilities?: string[];
};

export type PokemonStat = {
  name: string;
  value: number;
};

export type PokemonForm = {
  name: string;
  image?: string;
  isDefault?: boolean;
};

export type PokemonApiResult = {
  name: string;
  url: string;
};

export type PokemonType = {
  type: {
    name: string;
    url: string;
  };
};
