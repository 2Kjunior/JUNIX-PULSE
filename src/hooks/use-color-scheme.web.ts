import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * Sur le web, la page peut être préparée à l'avance (rendu statique) : le mode du navigateur
 * n'est connu qu'une fois la page chargée, alors on répond « clair » jusque-là.
 */
export function useColorScheme() {
  const [estCharge, changerEstCharge] = useState(false);

  useEffect(() => {
    changerEstCharge(true);
  }, []);

  const schema = useRNColorScheme();

  if (estCharge) {
    return schema;
  }

  return 'light';
}
