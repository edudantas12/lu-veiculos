import { empresa } from '../data/empresa';
import type { Pergunta } from '../data/faq';
import type { VeiculoCard } from '../types/veiculo';

const COMBUSTIVEL_SCHEMA: Record<string, string> = {
  Flex: 'FlexFuel',
  Gasolina: 'Gasoline',
  Etanol: 'Ethanol',
  Diesel: 'Diesel',
  Híbrido: 'Hybrid',
  Elétrico: 'Electricity',
};

export function schemaAutoDealer(site: URL, logoUrl: string, imagemUrl: string) {
  const e = empresa;
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': new URL('/#empresa', site).href,
    name: e.nome,
    description: e.descricaoCurta,
    url: site.href,
    logo: logoUrl,
    image: imagemUrl,
    telephone: e.telefoneSchema,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: e.endereco.logradouro,
      addressLocality: e.endereco.cidade,
      addressRegion: e.endereco.uf,
      addressCountry: e.endereco.pais,
      ...(e.endereco.cep ? { postalCode: e.endereco.cep } : {}),
    },
    ...(e.geo
      ? { geo: { '@type': 'GeoCoordinates', latitude: e.geo.lat, longitude: e.geo.lng } }
      : {}),
    openingHoursSpecification: e.horarios.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dias.map((d) => `https://schema.org/${d}`),
      opens: h.abre,
      closes: h.fecha,
    })),
    areaServed: e.areaAtendida.map((cidade) => ({ '@type': 'City', name: cidade })),
    sameAs: [...e.redes.instagram.map((i) => i.url), e.redes.facebook, e.googleMeuNegocio].filter(Boolean),
  };
}

export function schemaEstoque(site: URL, carros: VeiculoCard[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Estoque de veículos — ${empresa.nome}`,
    itemListElement: carros.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Car',
        name: `${c.titulo} ${c.anos}`,
        brand: { '@type': 'Brand', name: c.marca },
        vehicleModelDate: String(c.anoModelo),
        ...(c.km != null
          ? { mileageFromOdometer: { '@type': 'QuantitativeValue', value: c.km, unitCode: 'KMT' } }
          : {}),
        ...(c.cambio ? { vehicleTransmission: c.cambio } : {}),
        ...(c.combustivel ? { fuelType: COMBUSTIVEL_SCHEMA[c.combustivel] ?? c.combustivel } : {}),
        itemCondition: 'https://schema.org/UsedCondition',
        image: new URL(c.foto.src, site).href,
        ...(c.precoFinal != null
          ? {
              offers: {
                '@type': 'Offer',
                price: c.precoFinal,
                priceCurrency: 'BRL',
                availability: c.reservado
                  ? 'https://schema.org/LimitedAvailability'
                  : 'https://schema.org/InStock',
                seller: { '@id': new URL('/#empresa', site).href },
              },
            }
          : {}),
      },
    })),
  };
}

export function schemaFaq(perguntas: Pergunta[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: perguntas.map((p) => ({
      '@type': 'Question',
      name: p.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: p.resposta },
    })),
  };
}
